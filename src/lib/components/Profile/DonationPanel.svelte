<script>
    import { parseTokenAmount, formatTokenAmount } from '$lib/utils/currency.utils';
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
    function parseAmount(value, currency) { return parseTokenAmount(value, getDecimalsByCurrency(currency)); }
    const formatAmount = formatTokenAmount;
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
    let pendingTransfer = null;
    let recoveryKey = "";
    function restorePending(owner) {
        recoveryKey = owner ? "defunds:donation:v1:" + DEFUND_CANISTER_ID + ":" + owner : "";
        pendingTransfer = null; recovery = "";
        claimBlock = ""; claimAmount = "";
        if (!recoveryKey) return;
        try {
            const raw = localStorage.getItem(recoveryKey);
            if (!raw) return;
            pendingTransfer = JSON.parse(raw);
            recovery = pendingTransfer.block == null ? "Transfer outcome unknown. Check your ledger history before sending again." : pendingTransfer.currency + " / Block " + pendingTransfer.block;
            claimCurrency = pendingTransfer.currency;
            claimAmount = formatAmount(BigInt(pendingTransfer.amount), getDecimalsByCurrency(claimCurrency));
            claimBlock = pendingTransfer.block ?? "";
        } catch (_) { recovery = "Recovery storage unavailable or damaged. Verify previous transfers before donating."; }
    }
    function persistPending(key, record) {
        localStorage.setItem(key, JSON.stringify(record));
        if (key === recoveryKey) { pendingTransfer = record; recovery = record.block == null ? "Transfer outcome unknown; verify ledger history." : record.currency + " / Block " + record.block; }
    }
    function clearPending(key) {
        localStorage.removeItem(key);
        if (key === recoveryKey) { pendingTransfer = null; recovery = ""; }
    }
    let receiptError = "";
    let historyVersion = 0;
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
            const owner = store.isAuthed && principal ? String(principal) : "";
            const nextKey = owner ? "defunds:donation:v1:" + DEFUND_CANISTER_ID + ":" + owner : "";
            const changed = nextKey !== recoveryKey || agent !== store.agent;
            if (nextKey !== recoveryKey) restorePending(owner);
            backend = store.backend;
            icpledger = store.icpledger;
            agent = store.agent;
            if (changed) { donations = []; receiptError = ""; void loadDonations(); }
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
        const key = recoveryKey;
        const currentAgent = agent;
        const currentBackend = backend;
        try {
            const amount = parseAmount(donationAmount, currency);
            const api = icrcBackend();
            if (currency !== "ICP") {
                const rates = await api.getExchangeRates();
                const rate = rates.find(([id]) => id === ledgers[currency])?.[1];
                if (!rate || amount * rate / 10n ** BigInt(getDecimalsByCurrency(currency)) === 0n) throw new Error("Currency not enabled or donation below minimum governance credit");
            }
            const ledger = Actor.createActor(ledgerIdl, {agent:currentAgent, canisterId: ledgers[currency]});
            const fee = await ledger.icrc1_fee();
            if (!key || key !== recoveryKey || currentAgent !== agent) throw new Error("Account changed; restart donation");
            if (localStorage.getItem(key)) throw new Error("An unresolved donation already exists");
            const createdAt = BigInt(Date.now()) * 1000000n;
            const record = {currency, amount:String(amount), fee:String(fee), createdAt:String(createdAt), block:null};
            persistPending(key, record);
            const result = await ledger.icrc1_transfer({from_subaccount: [], to: {owner: Principal.fromText(DEFUND_CANISTER_ID), subaccount: []}, amount, fee: [fee], memo: [], created_at_time: [createdAt]});
            if (!("Ok" in result) && !("Duplicate" in result.Err)) {
                clearPending(key);
                throw new Error("Ledger rejected transfer: " + Object.keys(result.Err)[0]);
            }
            const block = "Ok" in result ? result.Ok : result.Err.Duplicate.duplicate_of;
            persistPending(key, {...record,block:String(block)});
            if (key !== recoveryKey || currentAgent !== agent) throw new Error("Account changed; claim from original account");
            recovery = currency + " / Block " + block + " / Amount " + formatAmount(amount, getDecimalsByCurrency(currency));
            claimCurrency = currency; claimBlock = String(block); claimAmount = formatAmount(amount, getDecimalsByCurrency(currency));
            const credited = currency === "ICP" ? await currentBackend.donate(amount, {ICP: null}, block) : await api.donateIcrc(getCurrencyObjectByName(currency), block, amount);
            if (!("ok" in credited)) throw new Error("Transfer succeeded; claim required: " + credited.err);
            if (currency === "ICP") {
                const confirmed = await currentBackend.confirmDonation(block);
                if (!("ok" in confirmed)) throw new Error(confirmed.err);
            }
            clearPending(key);
            showNotification("Donation recorded", "success");
            await loadDonations();
        } catch (e) { showNotification(e.message, "error"); }
        finally { busy = false; hideProgress(); }
    }
    async function retryClaim() {
        if (!isAuthed || busy || claimingBlock !== null) return;
        busy = true;
        const key = recoveryKey;
        const saved = pendingTransfer;
        const currency = claimCurrency;
        const currentBackend = backend;
        const api = icrcBackend();
        try {
            if (!/^\d+$/.test(claimBlock.trim())) throw new Error("Invalid block index");
            const block = BigInt(claimBlock.trim());
            if (claimCurrency === "ICP" && block > max) throw new Error("Block index too large");
            const amount = parseAmount(claimAmount, currency);
            if (saved && (saved.currency !== currency || saved.amount !== String(amount) || (saved.block != null && saved.block !== String(block)))) throw new Error("Claim must match the saved transfer");
            const result = currency === "ICP" ? await currentBackend.donate(amount, {ICP: null}, block) : await api.donateIcrc(getCurrencyObjectByName(currency), block, amount);
            if (!("ok" in result)) throw new Error(result.err);
            if (currency === "ICP") {
                const confirmed = await currentBackend.confirmDonation(block);
                if (!("ok" in confirmed)) throw new Error(confirmed.err);
            }
            if (saved && saved.currency === currency && saved.amount === String(amount) && (saved.block == null || saved.block === String(block))) clearPending(key);
            await loadDonations();
            showNotification("Donation recorded", "success");
        } catch(e) { showNotification(e.message, "error"); }
        finally { busy = false; }
    }
    async function handleConfirm(blockIndex) {
        if (backend && !busy && claimingBlock === null) {
            claimingBlock = blockIndex;
            const key = recoveryKey;
            const saved = pendingTransfer;
            const currentBackend = backend;
            showProgress();
            try {
                const result = await currentBackend.confirmDonation(blockIndex);
                if ("ok" in result) {
                    if (saved?.currency === "ICP" && saved.block === String(blockIndex)) clearPending(key);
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
        const version = ++historyVersion;
        const currentBackend = backend;
        if (!isAuthed || !currentBackend || !agent) return;
        const api = icrcBackend();
        const results = await Promise.allSettled([currentBackend.getMyDonations(), api.getMyIcrcDonationReceipts()]);
        if (version !== historyVersion) return;
        const [icp, icrc] = results;
        donations = [
            ...(icp.status === "fulfilled" ? icp.value : []),
            ...(icrc.status === "fulfilled" ? icrc.value.map(r => ({...r, currency: getCurrencyObjectByName(Object.keys(ledgers).find(k => ledgers[k] === r.ledger.toText()) || r.ledger.toText()), isConfirmed: true})) : [])
        ].sort((a,b) => a.timestamp > b.timestamp ? -1 : a.timestamp < b.timestamp ? 1 : 0);
        receiptError = [icp.status === "rejected" ? "ICP history unavailable" : "", icrc.status === "rejected" ? "ICRC history unavailable" : ""].filter(Boolean).join("; ");
    }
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
        {#if recovery}<p class="text-amber-700">Unresolved donation. Verify or claim the existing transfer; do not transfer again: {recovery}</p>{/if}
        <div class="flex flex-wrap gap-2 mt-3">
            <select bind:value={claimCurrency} disabled={busy || !!pendingTransfer} class="border rounded p-2">{#each Object.keys(ledgers) as currency}<option value={currency}>{currency}</option>{/each}</select>
            <input bind:value={claimBlock} disabled={busy || pendingTransfer?.block != null} placeholder="Block index" class="border rounded p-2" />
            <input bind:value={claimAmount} disabled={busy || !!pendingTransfer} placeholder="Amount" class="border rounded p-2" />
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
