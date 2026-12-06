<script>
    import { onMount } from "svelte";
    import { globalStore } from "$lib/store";
    import { Principal } from "@dfinity/principal";
    import { DEFUND_CANISTER_ID, ICP_LEDGER_CANISTER_ID, ckUSDC_LEDGER_CANISTER_ID, ckBTC_LEDGER_CANISTER_ID, ckETH_LEDGER_CANISTER_ID } from "$lib/constants";
    import { Actor } from "@dfinity/agent";
    import { IDL } from "@dfinity/candid";
    const ledgers = { ICP: ICP_LEDGER_CANISTER_ID, ckUSDC: ckUSDC_LEDGER_CANISTER_ID, ckBTC: ckBTC_LEDGER_CANISTER_ID, ckETH: ckETH_LEDGER_CANISTER_ID };
    const max = 18446744073709551615n;
    const currencyIdl = IDL.Variant({ ICP: IDL.Null, ckUSDC: IDL.Null, ckBTC: IDL.Null, ckETH: IDL.Null, ICRC: IDL.Text });
    const resultIdl = IDL.Variant({ok: IDL.Nat, err: IDL.Text});
    const receiptIdl = IDL.Record({donor: IDL.Principal, ledger: IDL.Principal, blockIndex: IDL.Nat, amount: IDL.Nat64, decimals: IDL.Nat8, rate: IDL.Nat64, score: IDL.Nat64, timestamp: IDL.Int});
    const donationIdl = () => IDL.Service({getExchangeRates: IDL.Func([], [IDL.Vec(IDL.Tuple(IDL.Text, IDL.Nat64))], ["query"]), donateIcrc: IDL.Func([currencyIdl, IDL.Nat, IDL.Nat64], [resultIdl], []), getMyIcrcDonationReceipts: IDL.Func([], [IDL.Vec(receiptIdl)], ["query"])});
    const ledgerIdl = () => IDL.Service({icrc1_fee: IDL.Func([], [IDL.Nat], ["query"]), icrc1_transfer: IDL.Func([IDL.Record({from_subaccount: IDL.Opt(IDL.Vec(IDL.Nat8)), to: IDL.Record({owner: IDL.Principal, subaccount: IDL.Opt(IDL.Vec(IDL.Nat8))}), amount: IDL.Nat, fee: IDL.Opt(IDL.Nat), memo: IDL.Opt(IDL.Vec(IDL.Nat8)), created_at_time: IDL.Opt(IDL.Nat64)})], [IDL.Variant({Ok: IDL.Nat, Err: IDL.Variant({BadFee: IDL.Record({expected_fee: IDL.Nat}), BadBurn: IDL.Record({min_burn_amount: IDL.Nat}), InsufficientFunds: IDL.Record({balance: IDL.Nat}), TooOld: IDL.Null, CreatedInFuture: IDL.Record({ledger_time: IDL.Nat64}), TemporarilyUnavailable: IDL.Null, Duplicate: IDL.Record({duplicate_of: IDL.Nat}), GenericError: IDL.Record({error_code: IDL.Nat, message: IDL.Text})})})], [])});
    function parseAmount(value, currency) {
        const d = getDecimalsByCurrency(currency);
        const m = /^(\d+)(?:\.(\d+))?$/.exec(String(value).trim());
        if (!m || (m[2] || "").length > d) throw new Error("Invalid amount or precision");
        const n = BigInt(m[1]) * 10n ** BigInt(d) + BigInt((m[2] || "").padEnd(d, "0"));
        if (n <= 0n || n > max) throw new Error("Amount outside supported range");
        return n;
    }
    function formatAmount(n, d) { const s = String(n).padStart(d + 1, "0"); return d ? s.slice(0, -d) + "." + s.slice(-d) : s; }
    import {
        getCurrencyName,
        getCurrencyObjectByName,
        getDecimalsByCurrency,
    } from "$lib/utils/currency.utils";
    import { showProgress, hideProgress } from "$lib/stores/progress";
    import { showNotification } from "$lib/stores/notification";

    let donationAmount = "0.01";
    let agent;
    let busy = false;
    let claimBlock = "";
    let claimAmount = "";
    let claimCurrency = "ckUSDC";
    let recovery = "";
    let receiptError = "";
    let donationCurrency = "ICP";
    let donations = [];
    let isAuthed = false;
    let principal;
    let backend;
    let icpledger;

    let claimingBlock = null;
    $: latestPending = donations.find((donation) => !donation.isConfirmed);

    onMount(() => {
        const unsubscribe = globalStore.subscribe((store) => {
            isAuthed = store.isAuthed;
            principal = store.principal;
            backend = store.backend;
            icpledger = store.icpledger;
            agent = store.agent;
        });

        return () => {
            unsubscribe();
        };
    });

    function icrcBackend() { return Actor.createActor(donationIdl, {agent, canisterId: DEFUND_CANISTER_ID}); }
    async function handleDonate() {
        if (!isAuthed || !agent || busy || recovery) return;
        busy = true;
        showProgress();
        const currency = donationCurrency;
        try {
            const amount = parseAmount(donationAmount, currency);
            const api = icrcBackend();
            if (currency !== "ICP") {
                const rates = await api.getExchangeRates();
                const rate = rates.find(([id]) => id === ledgers[currency])?.[1];
                if (!rate || amount * rate / 10n ** BigInt(getDecimalsByCurrency(currency)) === 0n) throw new Error("Currency not enabled or donation below minimum governance credit");
            }
            const ledger = Actor.createActor(ledgerIdl, {agent, canisterId: ledgers[currency]});
            const fee = await ledger.icrc1_fee();
            const result = await ledger.icrc1_transfer({from_subaccount: [], to: {owner: Principal.fromText(DEFUND_CANISTER_ID), subaccount: []}, amount, fee: [fee], memo: [], created_at_time: []});
            if (!("Ok" in result)) throw new Error("Ledger rejected transfer: " + Object.keys(result.Err)[0]);
            const block = result.Ok;
            recovery = currency + " / Block " + block + " / Amount " + formatAmount(amount, getDecimalsByCurrency(currency));
            claimCurrency = currency; claimBlock = String(block); claimAmount = formatAmount(amount, getDecimalsByCurrency(currency));
            const credited = currency === "ICP" ? await backend.donate(amount, {ICP: null}, block) : await api.donateIcrc(getCurrencyObjectByName(currency), block, amount);
            if (!("ok" in credited)) throw new Error("Transfer succeeded; claim required: " + credited.err);
            recovery = "";
            showNotification("Donation recorded", "success");
            await loadDonations();
        } catch (e) { showNotification(e.message, "error"); }
        finally { busy = false; hideProgress(); }
    }
    async function retryClaim() {
        if (!isAuthed || busy || claimingBlock !== null) return;
        busy = true;
        try {
            if (!/^\d+$/.test(claimBlock.trim())) throw new Error("Invalid block index");
            const block = BigInt(claimBlock.trim());
            if (block > max) throw new Error("Block index too large");
            const amount = parseAmount(claimAmount, claimCurrency);
            const result = claimCurrency === "ICP" ? await backend.donate(amount, {ICP: null}, block) : await icrcBackend().donateIcrc(getCurrencyObjectByName(claimCurrency), block, amount);
            if (!("ok" in result)) throw new Error(result.err);
            recovery = "";
            await loadDonations();
            showNotification("Donation recorded", "success");
        } catch(e) { showNotification(e.message, "error"); }
        finally { busy = false; }
    }
    async function handleConfirm(blockIndex) {
        if (backend && !busy && claimingBlock === null) {
            claimingBlock = blockIndex;
            showProgress();
            try {
                const result = await backend.confirmDonation(blockIndex);
                if ("ok" in result) {
                    showNotification("Donation confirmed!", "success");
                    await loadDonations();
                } else {
                    showNotification(result.err, "error");
                }
            } catch (error) {
                showNotification("Error confirming donation: " + error.message, "error");
            } finally {
                claimingBlock = null;
                hideProgress();
            }
        }
    }
    async function loadDonations() {
        if (backend) {
            donations = await backend.getMyDonations();
            try {
                const receipts = await icrcBackend().getMyIcrcDonationReceipts();
                donations = [...donations, ...receipts.map(r => ({...r, currency: getCurrencyObjectByName(Object.keys(ledgers).find(k => ledgers[k] === r.ledger.toText()) || r.ledger.toText()), isConfirmed: true}))];
                receiptError = "";
            } catch(e) { receiptError = "ICRC history unavailable: " + e.message; }
            donations.sort((a, b) => Number(b.timestamp) - Number(a.timestamp));
            console.log("Donations:", donations);
        }
    }

    onMount(() => {
        loadDonations();
    });
</script>

<div class="donation-panel mt-8">
    <!-- Donation Form -->
    <div class="bg-white rounded-lg p-4 sm:p-6 shadow-sm mb-6">
        <h3 class="text-lg sm:text-xl font-semibold mb-4">Make a Donation</h3>

        <div class="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <input
                type="text" inputmode="decimal"
                bind:value={donationAmount}
                placeholder="Amount"
                class="w-full sm:flex-1 px-4 py-2 border rounded-lg text-sm sm:text-base text-slate-900 placeholder:text-slate-400"
                min="0"
                step="0.01"
            />
            <select
                bind:value={donationCurrency}
                class="w-full sm:w-auto px-4 py-2 border rounded-lg text-sm sm:text-base text-slate-900"
            >
                {#each Object.keys(ledgers) as currency}<option value={currency}>{currency}</option>{/each}

            </select>
            <button
                on:click={handleDonate} disabled={busy || claimingBlock !== null || !isAuthed || !!recovery}
                class="w-full sm:w-auto bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 text-sm sm:text-base transition-colors"
            >
                Donate
            </button>
        </div>
    </div>
    <div class="bg-white rounded-lg p-4 mb-6">
        <h3 class="font-semibold">Claim existing transfer</h3>
        {#if recovery}<p class="text-amber-700">Transfer sent. Save this receipt; do not transfer again: {recovery}</p>{/if}
        <div class="flex flex-wrap gap-2 mt-3">
            <select bind:value={claimCurrency} class="border rounded p-2">{#each Object.keys(ledgers) as currency}<option value={currency}>{currency}</option>{/each}</select>
            <input bind:value={claimBlock} placeholder="Block index" class="border rounded p-2" />
            <input bind:value={claimAmount} placeholder="Amount" class="border rounded p-2" />
            <button disabled={busy || !isAuthed} on:click={retryClaim} class="bg-blue-600 text-white rounded p-2">Claim transfer</button>
        </div>
        {#if receiptError}<p class="text-amber-700">{receiptError}</p>{/if}
    </div>
    <!-- Donation List -->
    <div class="bg-white rounded-lg p-6 shadow-sm">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 class="text-lg font-semibold">Recent Donations</h3>
            {#if latestPending}
                <button type="button" disabled={busy || claimingBlock !== null}
                    on:click={() => handleConfirm(latestPending.blockIndex)}
                    class="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50">
                    {claimingBlock === latestPending.blockIndex ? "Claiming…" : "Claim latest donation"}
                </button>
            {/if}
        </div>
        <div class="space-y-4">
            {#each donations as donation}
                <div class="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                    <div>
                        <p class="text-sm text-gray-500">
                            {new Date(Number(donation.timestamp) / 1_000_000).toLocaleString()}
                        </p>
                    </div>
                    <div class="flex items-center gap-4">
                        <div class="text-lg font-semibold text-green-600">
                            {formatAmount(donation.amount, donation.decimals ?? getDecimalsByCurrency(getCurrencyName(donation.currency)))}
                            {getCurrencyName(donation.currency)}
                        </div>
                        {#if !donation.isConfirmed}
                            <button type="button" disabled={claimingBlock !== null}
                                on:click={() => handleConfirm(donation.blockIndex)}
                                class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                            >
                                {claimingBlock === donation.blockIndex ? "Claiming…" : "Claim"}
                            </button>
                        {/if}
                    </div>
                </div>
            {/each}
        </div>
    </div>
</div>
