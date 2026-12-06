<script>
	import "../../app.css";

	import { onMount } from "svelte";

	import { Principal } from "@dfinity/principal";
	import { Actor } from "@dfinity/agent";
	import { IDL } from "@dfinity/candid";
	const tokens = [{symbol:"ckUSDC",decimals:6},{symbol:"ckBTC",decimals:8},{symbol:"ckETH",decimals:18}];
	const treasuryIdl = () => IDL.Service({getMainFundIcrcTreasuryState: IDL.Func([IDL.Variant({ICP:IDL.Null,ckUSDC:IDL.Null,ckBTC:IDL.Null,ckETH:IDL.Null,ICRC:IDL.Text})],[IDL.Variant({ok:IDL.Record({balance:IDL.Nat,reserved:IDL.Nat,available:IDL.Nat,fee:IDL.Nat}),err:IDL.Text})],[])});
	let tokenStates = {};
	let generation = 0;
	function exact(n,d) { const s=String(n).padStart(d+1,"0"); return (s.slice(0,-d)+"."+s.slice(-d)).replace(/0+$/,"").replace(/\.$/,""); }
	async function loadTokens(agent) {
		const version=++generation;
		tokenStates={};
		if(!agent) return;
		const api=Actor.createActor(treasuryIdl,{agent,canisterId:DEFUND_CANISTER_ID});
		const rows=await Promise.allSettled(tokens.map(t=>api.getMainFundIcrcTreasuryState({[t.symbol]:null})));
		if(version!==generation) return;
		tokenStates=Object.fromEntries(tokens.map((t,i)=>[t.symbol,rows[i].status==="fulfilled"?rows[i].value:{err:"Unavailable"}]));
	}


	import {
		DEFUND_CANISTER_ID,
		DEFUND_TREASURY_ACCOUNT,
		getTokenNameByID,
		ICP_LEDGER_CANISTER_ID,
		ICP_TOKEN_DECIMALS,
	} from "$lib/constants";
	import DonationForm from "$lib/components/Donation/DonationForm.svelte";
	import Dialog from "$lib/components/common/Dialog.svelte";

	import { globalStore } from "$lib/store"; // Import your global store

	let icpledger = undefined;
	let backend = undefined;

	let isAuthed = false;
	let showDonationForm = false;
	let showApplicationForm = false;
	let totalVotingPower = 0;

	onMount(() => globalStore.subscribe((value) => {
		icpledger = value.icpledger;
		isAuthed = value.isAuthed;
		backend = value.backend;
		void loadTokens(value.agent);
	}));

	let totalDonations = 0;
	onMount(async () => {
		try {
			if (icpledger) {
				let balance = await icpledger.icrc1_balance_of({
					owner: Principal.fromText(DEFUND_CANISTER_ID),
					subaccount: [],
				});
			    console.log("Balance:", balance);
				totalDonations = Number(balance) / ICP_TOKEN_DECIMALS;
			}
			if(backend) {
				totalVotingPower = await backend.getTotalVotingPower();
			}
			// icpledger = ICPLedger.createActor(
			// 	new HttpAgent({
			// 		host: HOST_MAINNET,
			// 	}),
			// 	ICP_LEDGER_CANISTER_ID,
			// 	{ actorOptions: {} },
			// );
		} catch (error) {
			console.error("Error fetching user balance:", error);
		}
	});

	
</script>

<div class="rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-10 shadow-finance">
	<header class="mb-8 text-center">
		<h1 class="mb-6 text-4xl font-semibold tracking-tight text-slate-100">
			Your Fund, You Decide
		</h1>
		<div class="mb-8 text-sm text-slate-400">
			Current Total Governance Power: {Number(totalVotingPower)}
			
		</div>
		<div class="relative inline-block">
			<div class="treasure-box rounded-xl border border-slate-700 bg-slate-950 px-6 py-4">
				<a
					href={DEFUND_TREASURY_ACCOUNT}
					target="_blank"
					rel="noopener noreferrer"
					class="text-lg font-semibold text-sky-300 hover:text-sky-200 hover:underline"
				>
					{totalDonations}
					{getTokenNameByID(ICP_LEDGER_CANISTER_ID)}
				</a>
			</div>
		</div>
		
		<div class="mt-6 grid gap-3 sm:grid-cols-3">
			{#each tokens as token}
				<div class="rounded-xl border border-slate-700 bg-slate-950 p-4 text-left">
					<p class="text-sm text-slate-400">{token.symbol}</p>
					{#if tokenStates[token.symbol]?.ok}
						<p class="text-xl text-slate-100">{exact(tokenStates[token.symbol].ok.balance,token.decimals)}</p>
						<p class="text-xs text-amber-300">Reserved: {exact(tokenStates[token.symbol].ok.reserved,token.decimals)}</p>
						<p class="text-xs text-emerald-300">Available: {exact(tokenStates[token.symbol].ok.available,token.decimals)}</p>
					{:else}<p class="text-sm text-slate-400">Balance unavailable</p>{/if}
				</div>
			{/each}
		</div>
		<a href="/dao" class="mt-4 inline-block text-sm text-sky-300">Treasury details</a>
	</header>
</div>

<style>
	.treasure-box {
		position: relative;
		z-index: 1;
	}
</style>
