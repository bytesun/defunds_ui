<script>
    import ListItem from '$lib/components/Donation/ListItem.svelte';
    import { onMount } from 'svelte';
    import { HttpAgent, Actor } from '@dfinity/agent';
    import { IDL } from '@dfinity/candid';
    import { getTokenNameByID } from '$lib/constants';
    import { formatTokenAmount } from '$lib/utils/currency.utils';
    const receiptIdl = () => IDL.Service({getRecentIcrcDonationReceipts: IDL.Func([IDL.Nat],[IDL.Vec(IDL.Record({donor:IDL.Principal,ledger:IDL.Principal,blockIndex:IDL.Nat,amount:IDL.Nat64,decimals:IDL.Nat8,rate:IDL.Nat64,score:IDL.Nat64,timestamp:IDL.Int}))],["query"])});
    let receipts = [];
    let receiptError = '';
    let receiptLoading = true;
    async function loadReceipts() {
        receiptLoading = true; receiptError = '';
        try {
            const agent = new HttpAgent({host:HOST_MAINNET});
            receipts = await Actor.createActor(receiptIdl,{agent,canisterId:DEFUND_CANISTER_ID}).getRecentIcrcDonationReceipts(30n);
        } catch(e) { receiptError = 'Verified ICRC history unavailable.'; }
        finally { receiptLoading = false; }
    }
    import { Principal } from '@dfinity/principal';
    import * as ICPIndex from '$declarations/icp_index';
    import { DEFUND_CANISTER_ID, HOST_MAINNET, ICP_INDEX_CANISTER_ID, ICP_LEDGER_CANISTER_ID, DEFUND_TREASURY_ACCOUNT } from '$lib/constants';
    import { createBlockTimeReader } from '$lib/utils/icp-block-time.js';
    import { parseDonationTransactions, resolveDonationTimes } from '$lib/utils/donation-history.js';

    let donationHistory = [];
    let loading = true;
    let error = '';

    async function loadDonations() {
        loading = true;
        error = '';
        try {
            const agent = new HttpAgent({ host: HOST_MAINNET });
            const index = ICPIndex.createActor(ICP_INDEX_CANISTER_ID, { agent });
            const result = await index.get_account_transactions({
                max_results: 30n,
                start: [],
                account: { owner: Principal.fromText(DEFUND_CANISTER_ID), subaccount: [] }
            });
            donationHistory = parseDonationTransactions(result, DEFUND_TREASURY_ACCOUNT.split('/').pop(), ICP_LEDGER_CANISTER_ID);
            loading = false;
            const { ledger, queryArchive } = createBlockTimeReader(agent, ICP_LEDGER_CANISTER_ID);
            donationHistory = await resolveDonationTimes(donationHistory, ledger, queryArchive);
        } catch (cause) {
            error = cause?.message || 'Failed to load donations.';
        } finally {
            loading = false;
        }
    }

    onMount(() => { loadDonations(); loadReceipts(); });
</script>
<div class="w-full">
    <h3 class="font-semibold mb-2">Verified ICRC donations</h3>
    {#if receiptLoading}<p>Loading verified donations…</p>{:else if receiptError}<p>{receiptError} <button on:click={loadReceipts}>Retry</button></p>{:else if !receipts.length}<p>No verified ICRC donations yet.</p>{/if}
    <div class="max-h-72 overflow-y-auto mb-4">
        {#each receipts as receipt (receipt.ledger.toText() + ":" + receipt.blockIndex)}
            <div class="border-b border-slate-500/30 py-2">
                <div class="font-semibold">{formatTokenAmount(receipt.amount,receipt.decimals)} {getTokenNameByID(receipt.ledger.toText())}</div>
                <div class="text-xs break-all">{receipt.donor.toText()} · Block {receipt.blockIndex.toString()}</div>
                <div class="text-xs">{new Date(Number(receipt.timestamp)/1000000).toLocaleString()} · Confirmed</div>
            </div>
        {/each}
    </div>
    <h3 class="font-semibold mb-2">ICP treasury transfers</h3>
    <div class="h-[600px] overflow-y-auto">
        {#if loading}
            <p class="text-sm text-slate-300" role="status">Loading donations...</p>
        {:else if error}
            <p class="text-sm text-rose-200" role="alert">{error}</p>
            <button type="button" class="text-sky-300" on:click={loadDonations}>Retry</button>
        {:else if donationHistory.length === 0}
            <p class="text-sm text-slate-300">No incoming donations in the latest 30 treasury transactions.</p>
        {/if}
        {#each donationHistory as donation}
            <ListItem {donation} />
        {/each}
    </div>
</div>

<style>
    .overflow-y-auto {
        scrollbar-width: thin;
        scrollbar-color: #cbd5e1 #f1f5f9;
    }

    .overflow-y-auto::-webkit-scrollbar {
        width: 6px;
    }

    .overflow-y-auto::-webkit-scrollbar-track {
        background: #f1f5f9;
        border-radius: 3px;
    }

    .overflow-y-auto::-webkit-scrollbar-thumb {
        background-color: #cbd5e1;
        border-radius: 3px;
    }
</style>

