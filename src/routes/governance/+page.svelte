<script>
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { get } from 'svelte/store';
	import { globalStore } from '$lib/store';
	import * as governanceAPI from '$lib/api/governance';
	import { Principal } from '@dfinity/principal';
	import FormDialog from '$lib/components/common/FormDialog.svelte';
	import { showNotification as notify } from '$lib/stores/notification';
	import GroupManager from '$lib/components/GroupManager.svelte';

	let isAuthed = false;
	let principal = '';
	let governanceActor = null;
	let loading = false;
	let error = null;

	// Selected group
	let selectedGroup = null;
	let selectedGroupId = null;
	let groupInfo = null;

	// System info
	let systemInfo = {
		totalGroups: 0,
		totalMembers: 0,
		totalAssets: 0,
		totalProposals: 0,
		rulesVersion: 0,
	};

	// Proposals
	let proposals = [];
	let currentPage = 1;
	let pageSize = 10;

	// Assets and Rules for the selected group
	let assets = [];
	let rules = [];
	let members = [];
	let showMembers = false;
	let memberPrincipal = '';
	let memberRoles = [];
	let memberError = '';
	const roleNames = ['admin', 'proposer', 'voter', 'observer'];
	$: canPropose = members.some(m => m.active && m.principal.toText() === principal && m.roles.some(r => 'proposer' in r));
	$: canVote = members.some(m => m.active && m.principal.toText() === principal && m.roles.some(r => 'voter' in r));
	let requestVersion = 0;
	$: applicableRules = rules.filter(r => validRule(r) && (r.assetId.length === 0 || String(r.assetId[0]) === String(proposalForm.assetId)));
	$: selectedRuleId = applicableRules.some(r => String(r.ruleId) === String(proposalForm.ruleId)) ? proposalForm.ruleId : (applicableRules[0]?.ruleId ?? '');
	$: readyAssets = assets.filter(a => rules.some(r => validRule(r) && (r.assetId.length === 0 || String(r.assetId[0]) === String(a.assetId))));
	$: canManage = members.some(m => m.active && m.principal.toText() === principal && m.roles.some(role => 'admin' in role));

	let showCreateAsset = false;
	let showCreateRule = false;
	let assetForm = {
		category: 'native',
		assetType: 'cash',
		description: '',
		canisterId: '',
		tokenIdentifier: '',
		constraints: '',
	};
	let ruleForm = {
		assetId: '',
		threshold: 1,
		quorum: 1,
		timelock: '',
	};

	// Create proposal form
	let showCreateProposal = false;
	let proposalForm = {
		assetId: 1,
		amount: 0,
		purpose: '',
		payee: '',
		evidenceHash: '',
		ruleId: 1,
	};

	// Vote modal
	let showVoteModal = false;
	let selectedProposal = null;
	let deepLinkFundId = '';
	let deepLinkOpen = '';

	onMount(() => {
		const params = get(page).url.searchParams;
		deepLinkFundId = params.get('fundId') || '';
		deepLinkOpen = params.get('open') || '';

		return globalStore.subscribe(async (value) => {
			isAuthed = value.isAuthed;
			principal = value.principal?.toText() || '';
			governanceActor = value.governance;

			if (governanceActor) {
				await loadSystemInfo();
				if (deepLinkFundId) {
					await applyDeepLinkSelection();
				}
			}
		});
	});

	async function handleGroupSelected(event) {
		openRequestedSection('');
		selectedGroup = event.detail.group;
		selectedGroupId = event.detail.groupId;
		
		if (selectedGroupId) {
			await loadGroupData();
			if (deepLinkOpen) {
				openRequestedSection(deepLinkOpen);
				deepLinkOpen = '';
			}
		}
	}

	async function applyDeepLinkSelection() {
		if (!governanceActor || !deepLinkFundId) return;

		try {
			const allFunds = await governanceAPI.listGroups(governanceActor);
			const matchedFund = allFunds.find((fund) => String(fund.groupId) === String(deepLinkFundId));
			if (!matchedFund) return;

			selectedGroup = matchedFund;
			selectedGroupId = matchedFund.groupId;
			await loadGroupData();
			if (deepLinkOpen) {
				openRequestedSection(deepLinkOpen);
				deepLinkOpen = '';
			}
			deepLinkFundId = '';
		} catch (e) {
			console.error('Error applying deep link selection:', e);
		}
	}

	function openRequestedSection(section) {
		showMembers = false;
		showVoteModal = false;
		selectedProposal = null;
		showCreateAsset = false;
		showCreateRule = false;
		showCreateProposal = false;

		if (section === 'asset') {
			showCreateAsset = true;
		} else if (section === 'rule') {
			showCreateRule = true;
		} else if (section === 'proposal') {
			showCreateProposal = true;
		}
	}

	async function loadSystemInfo() {
		try {
			systemInfo = await governanceAPI.auditSystemInfo(governanceActor);
		} catch (e) {
			console.error('Error loading system info:', e);
		}
	}

	async function loadGroupData() {
		if (!governanceActor || !selectedGroupId) return;
		const version = ++requestVersion;
		const actor = governanceActor, id = selectedGroupId;
		loading = true;
		error = null;
		groupInfo = null;
		members = []; assets = []; rules = []; proposals = [];
		try {
			const [info, nextMembers, nextAssets, nextRules, nextProposals] = await Promise.all([
				actor.auditGroupInfo(id), actor.getGroupMembers(id), actor.getGroupAssets(id),
				actor.getGroupRules(id), actor.listGroupProposalsAudit(id, BigInt(currentPage), BigInt(pageSize))
			]);
			if (version !== requestVersion || actor !== governanceActor || id !== selectedGroupId) return;
			groupInfo = info; members = nextMembers; assets = nextAssets; rules = nextRules; proposals = nextProposals;
			proposalForm.assetId = assets.find(a => rules.some(r => validRule(r) && (!r.assetId.length || String(r.assetId[0]) === String(a.assetId))))?.assetId ?? '';
		} catch (e) {
			if (version === requestVersion) error = e.message;
		} finally {
			if (version === requestVersion) loading = false;
		}
	}

	function editMember(member) {
		memberPrincipal = member?.principal.toText() ?? '';
		memberRoles = member ? member.roles.map(r => Object.keys(r)[0]) : [];
		memberError = '';
		showMembers = true;
	}
	async function saveMember() {
		if (!canManage || loading || !memberRoles.length) return;
		const actor = governanceActor, id = selectedGroupId;
		memberError = '';
		try {
			const target = Principal.fromText(memberPrincipal.trim());
			if (target.toText() === principal && !memberRoles.includes('admin')) {
				memberError = 'Keep your admin role to avoid locking yourself out.';
				return;
			}
			loading = true;
			const result = await actor.addMember(id, target, memberRoles.map(role => ({ [role]: null })));
			if ('err' in result) throw new Error(result.err);
			if (id !== selectedGroupId || actor !== governanceActor) return;
			showMembers = false;
			await loadGroupData();
			notify('Member roles saved', 'success');
		} catch (e) {
			memberError = e.message;
		} finally {
			if (id === selectedGroupId && actor === governanceActor) loading = false;
		}
	}

	function validRule(rule) {
		return BigInt(rule.threshold) > 0n && BigInt(rule.quorum) > 0n;
	}

	function resetAssetForm() {
		assetForm = {
			category: 'native',
			assetType: 'cash',
			description: '',
			canisterId: '',
			tokenIdentifier: '',
			constraints: '',
		};
	}

	function resetRuleForm() {
		ruleForm = {
			assetId: assets[0]?.assetId ?? '',
			threshold: 1,
			quorum: 1,
			timelock: '',
		};
	}

	function buildAssetCategory(category) {
		return category === 'external' ? { external: null } : { native: null };
	}

	function buildAssetType(assetType) {
		switch (assetType) {
			case 'equipment':
				return { equipment: null };
			case 'grant':
				return { grant: null };
			case 'other':
				return { other: null };
			case 'cash':
			default:
				return { cash: null };
		}
	}

	async function handleCreateAsset() {
		if (!canManage || loading || !governanceActor || !selectedGroupId || !assetForm.description.trim()) return;

		loading = true;
		try {
			const result = await governanceAPI.registerAsset(
				governanceActor,
				selectedGroupId,
				buildAssetCategory(assetForm.category),
				buildAssetType(assetForm.assetType),
				assetForm.description.trim(),
				assetForm.canisterId.trim() || null,
				assetForm.tokenIdentifier.trim() || null,
				assetForm.constraints.trim() || null
			);

			if ('ok' in result) {
				notify(`Asset created with ID: ${result.ok}`);
				showCreateAsset = false;
				resetAssetForm();
				await loadGroupData();
			} else {
				notify(`Error: ${result.err}`);
			}
		} catch (e) {
			notify(`Error creating asset: ${e.message}`);
		} finally {
			loading = false;
		}
	}

	async function handleCreateRule() {
		if (!canManage || loading || !governanceActor || !selectedGroupId) return;

		loading = true;
		try {
			const result = await governanceAPI.setRule(
				governanceActor,
				selectedGroupId,
				ruleForm.assetId !== '' ? BigInt(ruleForm.assetId) : null,
				BigInt(ruleForm.threshold),
				BigInt(ruleForm.quorum),
				ruleForm.timelock ? BigInt(ruleForm.timelock) : null
			);

			if ('ok' in result) {
				notify(`Rule created with ID: ${result.ok}`);
				showCreateRule = false;
				resetRuleForm();
				await loadGroupData();
			} else {
				notify(`Error: ${result.err}`);
			}
		} catch (e) {
			notify(`Error creating rule: ${e.message}`);
		} finally {
			loading = false;
		}
	}

	async function handleCreateProposal() {
		if (!canPropose || loading || !governanceActor || !selectedGroupId || !applicableRules.some(r => String(r.ruleId) === String(selectedRuleId))) return;

		loading = true;
		try {
			const result = await governanceAPI.createProposal(
				governanceActor,
				selectedGroupId,
				BigInt(proposalForm.assetId),
				BigInt(proposalForm.amount),
				proposalForm.purpose,
				proposalForm.payee,
				proposalForm.evidenceHash || null,
				BigInt(selectedRuleId)
			);

			if ('ok' in result) {
				notify(`Proposal created with ID: ${result.ok}`);
				showCreateProposal = false;
				await loadGroupData();
				// Reset form
				proposalForm = {
					assetId: assets[0]?.assetId || 1,
					amount: 0,
					purpose: '',
					payee: '',
					evidenceHash: '',
					ruleId: rules[0]?.ruleId || 1,
				};
			} else {
				notify(`Error: ${result.err}`);
			}
		} catch (e) {
			notify(`Error creating proposal: ${e.message}`);
		} finally {
			loading = false;
		}
	}

	function openVoteModal(proposal) {
		selectedProposal = proposal;
		showVoteModal = true;
	}

	async function handleVote(approve) {
		if (!canVote || loading || !governanceActor || !selectedProposal) return;

		loading = true;
		try {
			const result = await governanceAPI.vote(
				governanceActor,
				selectedProposal.proposal.proposalId,
				approve
			);

			if ('ok' in result) {
				notify(`Vote ${approve ? 'approved' : 'rejected'} successfully!`);
				showVoteModal = false;
				await loadGroupData();
			} else {
				notify(`Error: ${result.err}`);
			}
		} catch (e) {
			notify(`Error voting: ${e.message}`);
		} finally {
			loading = false;
		}
	}

	function getStatusClass(status) {
		if ('pending' in status) return 'bg-yellow-100 text-yellow-800';
		if ('approved' in status) return 'bg-green-100 text-green-800';
		if ('rejected' in status) return 'bg-red-100 text-red-800';
		if ('executed' in status) return 'bg-blue-100 text-blue-800';
		return 'bg-gray-100 text-gray-800';
	}

	function getStatusText(status) {
		if ('pending' in status) return 'Pending';
		if ('approved' in status) return 'Approved';
		if ('rejected' in status) return 'Rejected';
		if ('executed' in status) return 'Executed';
		return 'Unknown';
	}

	function formatDate(timestamp) {
		const date = new Date(Number(timestamp) / 1000000); // Convert nanoseconds to milliseconds
		return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
	}

	function formatAssetCategory(category) {
		return 'native' in category ? 'Native' : 'External';
	}

	function formatAssetType(assetType) {
		if ('cash' in assetType) return 'Cash';
		if ('grant' in assetType) return 'Grant';
		if ('equipment' in assetType) return 'Equipment';
		return 'Other';
	}
</script>

<main class="container mx-auto px-4 py-8 bg-gray-50 min-h-screen">
	<h1 class="text-4xl font-bold mb-8 text-center text-blue-600">Unified Fund Governance</h1>

	{#if !isAuthed}
		<div class="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-6" role="alert">
			<p class="font-bold">Authentication Required</p>
			<p>Please login to access the governance system.</p>
		</div>
	{:else}
		<!-- System Overview -->
		<section class="bg-white shadow-lg rounded-lg p-6 mb-8">
			<h2 class="text-2xl font-semibold mb-4 text-blue-800 border-b pb-2">System Overview</h2>
			<div class="grid grid-cols-2 md:grid-cols-5 gap-4">
				<div class="bg-indigo-100 p-4 rounded-lg text-center">
					<div class="text-3xl font-bold text-indigo-600">{systemInfo.totalGroups}</div>
					<div class="text-sm text-gray-600">Total Funds</div>
				</div>
				<div class="bg-blue-100 p-4 rounded-lg text-center">
					<div class="text-3xl font-bold text-blue-600">{systemInfo.totalMembers}</div>
					<div class="text-sm text-gray-600">Total Members</div>
				</div>
				<div class="bg-green-100 p-4 rounded-lg text-center">
					<div class="text-3xl font-bold text-green-600">{systemInfo.totalAssets}</div>
					<div class="text-sm text-gray-600">Total Assets</div>
				</div>
				<div class="bg-purple-100 p-4 rounded-lg text-center">
					<div class="text-3xl font-bold text-purple-600">{systemInfo.totalProposals}</div>
					<div class="text-sm text-gray-600">Total Proposals</div>
				</div>
				<div class="bg-yellow-100 p-4 rounded-lg text-center">
					<div class="text-3xl font-bold text-yellow-600">{systemInfo.rulesVersion}</div>
					<div class="text-sm text-gray-600">Rules Version</div>
				</div>
			</div>
		</section>

		<!-- Fund Manager -->
		<GroupManager
			{governanceActor}
			on:groupSelected={handleGroupSelected}
		/>

		{#if selectedGroup && selectedGroupId}
			<!-- Fund Info -->
			<section class="bg-white shadow-lg rounded-lg p-6 mb-8">
				<div class="flex justify-between items-start mb-4">
					<div>
						<h2 class="text-2xl font-semibold text-blue-800 border-b pb-2">
							{selectedGroup.name} Fund Overview
						</h2>
						<p class="text-gray-600 mt-2">{selectedGroup.description}</p>
						<div class="flex gap-2 mt-3">
							{#if selectedGroup.hasNativeFunds}
								<span class="text-xs bg-green-100 text-green-700 px-2 py-1 rounded font-semibold">
									💰 Native Funds Management
								</span>
							{/if}
							{#if selectedGroup.active}
								<span class="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-semibold">
									⚖️ Governance & External Assets
								</span>
							{/if}
						</div>
					</div>
				</div>
				{#if groupInfo && groupInfo[0]}
					<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
						<div class="bg-blue-100 p-3 rounded-lg text-center">
							<div class="text-2xl font-bold text-blue-600">{groupInfo[0]?.totalMembers || 0}</div>
							<div class="text-xs text-gray-600">Members</div>
						</div>
						<div class="bg-green-100 p-3 rounded-lg text-center">
							<div class="text-2xl font-bold text-green-600">{groupInfo[0]?.totalAssets || 0}</div>
							<div class="text-xs text-gray-600">Assets</div>
						</div>
						<div class="bg-purple-100 p-3 rounded-lg text-center">
							<div class="text-2xl font-bold text-purple-600">{groupInfo[0]?.totalProposals || 0}</div>
							<div class="text-xs text-gray-600">Proposals</div>
						</div>
						<div class="bg-yellow-100 p-3 rounded-lg text-center">
							<div class="text-2xl font-bold text-yellow-600">{groupInfo[0]?.totalRules || 0}</div>
							<div class="text-xs text-gray-600">Rules</div>
						</div>
					</div>

					{#if selectedGroup.active}
						<div class="mt-6 grid gap-6 lg:grid-cols-2">
							<section class="rounded-xl border border-slate-200 bg-slate-50 p-5">
								<div class="flex items-center justify-between gap-4">
									<div>
										<h3 class="text-xl font-semibold text-slate-900">Assets</h3>
										<p class="text-sm text-slate-600">Register assets that proposals and rules can target.</p>
									</div>
									<button
										class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
										disabled={!canManage || loading}
										on:click={() => {
											showCreateAsset = !showCreateAsset;
											if (showCreateAsset) showCreateRule = false;
										}}
									>
										{showCreateAsset ? 'Cancel' : 'Create Asset'}
									</button>
								</div>

								{#if showCreateAsset && canManage}
									<FormDialog label="Create Asset" busy={loading} dismiss={() => showCreateAsset = false}>
<h3 class="text-xl font-semibold">Create Asset</h3>
<form class="mt-4 grid gap-4 rounded-lg border border-slate-200 bg-white p-4" on:submit|preventDefault={handleCreateAsset}>
										<div class="grid gap-4 md:grid-cols-2">
											<div>
												<label class="mb-2 block text-sm font-medium text-slate-700" for="assetCategory">Category</label>
												<select id="assetCategory" bind:value={assetForm.category} class="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900">
													<option value="native">Native</option>
													<option value="external">External</option>
												</select>
											</div>
											<div>
												<label class="mb-2 block text-sm font-medium text-slate-700" for="assetType">Type</label>
												<select id="assetType" bind:value={assetForm.assetType} class="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900">
													<option value="cash">Cash</option>
													<option value="grant">Grant</option>
													<option value="equipment">Equipment</option>
													<option value="other">Other</option>
												</select>
											</div>
										</div>
										<div>
											<label class="mb-2 block text-sm font-medium text-slate-700" for="assetDescription">Description</label>
											<input id="assetDescription" bind:value={assetForm.description} class="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900" placeholder="Describe the asset" required />
										</div>
										<div class="grid gap-4 md:grid-cols-2">
											<div>
												<label class="mb-2 block text-sm font-medium text-slate-700" for="assetCanisterId">Canister ID (optional)</label>
												<input id="assetCanisterId" bind:value={assetForm.canisterId} class="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900" placeholder="Principal or canister id" />
											</div>
											<div>
												<label class="mb-2 block text-sm font-medium text-slate-700" for="assetTokenIdentifier">Token identifier (optional)</label>
												<input id="assetTokenIdentifier" bind:value={assetForm.tokenIdentifier} class="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900" placeholder="Token id" />
											</div>
										</div>
										<div>
											<label class="mb-2 block text-sm font-medium text-slate-700" for="assetConstraints">Constraints (optional)</label>
											<textarea id="assetConstraints" bind:value={assetForm.constraints} rows="2" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900" placeholder="Any limits or notes"></textarea>
										</div>
										<button type="submit" class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700" disabled={loading}>
											{loading ? 'Creating...' : 'Save Asset'}
										</button>
									<button type="button" disabled={loading} on:click={() => showCreateAsset = false}>Cancel</button></form>
</FormDialog>
								{/if}

								<div class="mt-4 space-y-3">
									{#if assets.length === 0}
										<p class="rounded-lg bg-white p-4 text-sm text-slate-600">No assets registered yet.</p>
									{:else}
										{#each assets as asset}
											<div class="rounded-lg border border-slate-200 bg-white p-4">
												<div class="flex items-start justify-between gap-4">
													<div>
														<div class="text-sm font-semibold text-slate-900">#{asset.assetId} {asset.description}</div>
														<div class="mt-1 text-xs text-slate-600">{formatAssetCategory(asset.category)} · {formatAssetType(asset.assetType)}</div>
													</div>
													<div class="text-xs text-slate-500">Created {formatDate(asset.createdAt)}</div>
												</div>
											</div>
										{/each}
									{/if}
								</div>
							</section>

							<section class="rounded-xl border border-slate-200 bg-slate-50 p-5">
								<div class="flex items-center justify-between gap-4">
									<div>
										<h3 class="text-xl font-semibold text-slate-900">Rules</h3>
										<p class="text-sm text-slate-600">Define thresholds and quorum before proposals are submitted.</p>
									</div>
									<button
										class="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
										disabled={!canManage || loading}
										on:click={() => {
											showCreateRule = !showCreateRule;
											if (showCreateRule) showCreateAsset = false;
										}}
									>
										{showCreateRule ? 'Cancel' : 'Create Rule'}
									</button>
								</div>

								{#if showCreateRule && canManage}
									<FormDialog label="Create Rule" busy={loading} dismiss={() => showCreateRule = false}>
<h3 class="text-xl font-semibold">Create Rule</h3>
<form class="mt-4 grid gap-4 rounded-lg border border-slate-200 bg-white p-4" on:submit|preventDefault={handleCreateRule}>
										<div>
											<label class="mb-2 block text-sm font-medium text-slate-700" for="ruleAssetId">Asset (optional)</label>
											<select id="ruleAssetId" bind:value={ruleForm.assetId} class="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900">
												<option value="">Global rule</option>
												{#each assets as asset}
													<option value={asset.assetId}>#{asset.assetId} - {asset.description}</option>
												{/each}
											</select>
										</div>
										<div class="grid gap-4 md:grid-cols-2">
											<div>
												<label class="mb-2 block text-sm font-medium text-slate-700" for="ruleThreshold">Threshold</label>
												<input id="ruleThreshold" type="number" min="1" bind:value={ruleForm.threshold} class="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900" required />
											</div>
											<div>
												<label class="mb-2 block text-sm font-medium text-slate-700" for="ruleQuorum">Quorum</label>
												<input id="ruleQuorum" type="number" min="1" bind:value={ruleForm.quorum} class="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900" required />
											</div>
										</div>
										<div>
											<label class="mb-2 block text-sm font-medium text-slate-700" for="ruleTimelock">Timelock (nanoseconds, optional)</label>
											<input id="ruleTimelock" type="text" inputmode="numeric" pattern="[0-9]*" bind:value={ruleForm.timelock} class="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900" placeholder="Leave blank for no timelock" />
										</div>
										<button type="submit" class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700" disabled={loading}>
											{loading ? 'Creating...' : 'Save Rule'}
										</button>
									<button type="button" disabled={loading} on:click={() => showCreateRule = false}>Cancel</button></form>
</FormDialog>
								{/if}

								<div class="mt-4 space-y-3">
									{#if rules.length === 0}
										<p class="rounded-lg bg-white p-4 text-sm text-slate-600">No rules defined yet.</p>
									{:else}
										{#each rules as rule}
											<div class="rounded-lg border border-slate-200 bg-white p-4">
												<div class="flex items-start justify-between gap-4">
													<div>
														<div class="text-sm font-semibold text-slate-900">Rule #{rule.ruleId}</div>
														<div class="mt-1 text-xs text-slate-600">Threshold {rule.threshold} · Quorum {rule.quorum}</div>
														<div class="mt-1 text-xs text-slate-500">
															{#if rule.assetId.length > 0}
																Asset #{rule.assetId[0]}
															{:else}
																Global rule
															{/if}
														</div>
													</div>
													<div class="text-xs text-slate-500">Version {rule.version}</div>
												</div>
											</div>
										{/each}
									{/if}
								</div>
							</section>
						</div>
					{/if}
				{/if}
			</section>

		<section class="bg-white rounded-lg shadow p-6 mb-6">
	<h2 class="text-xl font-semibold">Governance Members</h2>
	{#if canManage}
		<button class="my-3 rounded bg-blue-600 text-white px-4 py-2" disabled={loading} on:click={() => editMember(null)}>Add Member</button>
	{/if}
	{#each members as member}
		<div class="border-b py-3 flex flex-wrap justify-between gap-2">
			<div class="min-w-0 break-all">{member.principal.toText()}<div class="text-sm text-slate-600">{member.roles.map(r => Object.keys(r)[0]).join(', ')}</div></div>
			{#if canManage}<button class="text-blue-700 underline" disabled={loading} on:click={() => editMember(member)}>Edit Roles</button>{/if}
		</div>
	{/each}
	{#if !canPropose}<p class="mt-3 text-sm text-slate-600">The proposer role is required to create proposals.</p>{/if}
</section>
{#if showMembers && canManage}
	<FormDialog label="Manage Member Roles" busy={loading} dismiss={() => showMembers = false}>
		<form class="grid gap-4" on:submit|preventDefault={saveMember}>
			<h3 class="text-xl font-semibold">Manage Member Roles</h3>
			<label>Principal<input class="block w-full border rounded p-2" bind:value={memberPrincipal} required /></label>
			{#each roleNames as role}
				<label class="flex gap-2 items-center"><input type="checkbox" bind:group={memberRoles} value={role} />{role}</label>
			{/each}
			{#if memberError}<p class="text-red-700" role="alert">{memberError}</p>{/if}
			<button type="submit" class="bg-blue-600 text-white rounded p-2" disabled={loading || !memberRoles.length}>Save Roles</button>
			<button type="button" disabled={loading} on:click={() => showMembers = false}>Cancel</button>
		</form>
	</FormDialog>
{/if}
<!-- Create Proposal Section -->
		<section class="bg-white shadow-lg rounded-lg p-6 mb-8">
			<div class="flex justify-between items-center mb-4">
				<h2 class="text-2xl font-semibold text-blue-800">Proposals</h2>
				<button
					class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
					on:click={() => (showCreateProposal = !showCreateProposal)}
					disabled={!canPropose || loading || !!error || readyAssets.length === 0}
				>
					{showCreateProposal ? 'Cancel' : 'Create Proposal'}
				</button>
			</div>

			{#if !loading && !error && readyAssets.length === 0}
				<div class="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-3 mb-4 text-sm">
					<p class="font-bold">Setup Required</p>
					<p>
						This group needs at least one asset with an applicable governance rule before proposals can be created.
					</p>
					{#if canManage}
						<div class="mt-3 flex gap-3">
							{#if !assets.length}<button class="underline font-semibold" on:click={() => openRequestedSection('asset')}>Configure Asset</button>{/if}
							{#if !readyAssets.length}<button class="underline font-semibold" on:click={() => openRequestedSection('rule')}>Configure Rule</button>{/if}
						</div>
					{:else}<p class="mt-2">A governance administrator must complete setup.</p>{/if}
				</div>
			{/if}

			{#if showCreateProposal && canPropose && readyAssets.length}
				<FormDialog label="New Proposal" busy={loading} dismiss={() => showCreateProposal = false}>
					<h3 class="text-xl font-semibold mb-4">New Proposal</h3>
					<form on:submit|preventDefault={handleCreateProposal}>
						<div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
							<div>
								<label class="block text-gray-700 text-sm font-bold mb-2" for="assetId">
									Asset
								</label>
								<select
									id="assetId"
									bind:value={proposalForm.assetId}
									class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
									required
								>
									{#each readyAssets as asset}
										<option value={asset.assetId}>
											#{asset.assetId} - {asset.description}
										</option>
									{/each}
								</select>
							</div>
							<div>
								<label class="block text-gray-700 text-sm font-bold mb-2" for="amount">
									Amount
								</label>
								<input
									id="amount"
									type="text" inputmode="numeric" pattern="[0-9]+"
									bind:value={proposalForm.amount}
									class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
									required
								/>
							</div>
							<div>
								<label class="block text-gray-700 text-sm font-bold mb-2" for="payee">
									Payee
								</label>
								<input
									id="payee"
									type="text"
									bind:value={proposalForm.payee}
									class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
									required
								/>
							</div>
							<div>
								<label class="block text-gray-700 text-sm font-bold mb-2" for="ruleId">
									Rule
								</label>
								<select
									id="ruleId"
									value={selectedRuleId}
									on:change={(event) => proposalForm.ruleId = event.currentTarget.value}
									class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
									required
								>
									{#each applicableRules as rule}
										<option value={rule.ruleId}>
											#{rule.ruleId} - Threshold: {rule.threshold}, Quorum: {rule.quorum}
										</option>
									{/each}
								</select>
							</div>
						</div>
						<div class="mb-4">
							<label class="block text-gray-700 text-sm font-bold mb-2" for="purpose">
								Purpose
							</label>
							<textarea
								id="purpose"
								bind:value={proposalForm.purpose}
								class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
								rows="3"
								required
							></textarea>
						</div>
						<div class="mb-4">
							<label class="block text-gray-700 text-sm font-bold mb-2" for="evidenceHash">
								Evidence Hash (Optional)
							</label>
							<input
								id="evidenceHash"
								type="text"
								bind:value={proposalForm.evidenceHash}
								class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
							/>
						</div>
						<button
							type="submit"
							class="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
							disabled={loading}
						>
							{loading ? 'Creating...' : 'Submit Proposal'}
						</button>
					<button type="button" disabled={loading} on:click={() => showCreateProposal = false}>Cancel</button>
					</form>
				</FormDialog>
			{/if}

			<!-- Proposals List -->
			{#if loading}
				<div class="text-center py-8">
					<div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
					<p class="mt-2 text-gray-600">Loading proposals...</p>
				</div>
			{:else if error}
				<div class="bg-red-100 border-l-4 border-red-500 text-red-700 p-4" role="alert">
					<p class="font-bold">Error</p>
					<p>{error}</p>
				</div>
			{:else if proposals.length === 0}
				<div class="text-center py-8 text-gray-600">
					<p>No proposals found. Create the first one!</p>
				</div>
			{:else}
				<div class="space-y-4">
					{#each proposals as proposalAudit}
						<div class="border rounded-lg p-4 hover:shadow-md transition-shadow">
							<div class="flex justify-between items-start mb-3">
								<div>
									<h3 class="text-lg font-semibold text-gray-800">
										Proposal #{proposalAudit.proposal.proposalId}
									</h3>
									<p class="text-sm text-gray-600">
										Asset ID: {proposalAudit.proposal.assetId} | Amount: {proposalAudit.proposal.amount}
									</p>
								</div>
								<span
									class="px-3 py-1 rounded-full text-sm font-semibold {getStatusClass(
										proposalAudit.proposal.status
									)}"
								>
									{getStatusText(proposalAudit.proposal.status)}
								</span>
							</div>
							<p class="text-gray-700 mb-2">{proposalAudit.proposal.purpose}</p>
							<div class="text-sm text-gray-600 mb-3">
								<p>Payee: {proposalAudit.proposal.payee}</p>							<p>Group ID: {proposalAudit.proposal.groupId}</p>								<p>Created: {formatDate(proposalAudit.proposal.createdAt)}</p>
								<p>Votes: {proposalAudit.votes.length} | Rule: #{proposalAudit.rule.ruleId}</p>
								<p>Threshold: {proposalAudit.rule.threshold} | Quorum: {proposalAudit.rule.quorum}</p>
							</div>
							{#if canVote && 'pending' in proposalAudit.proposal.status}
								<button
									class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-1 px-4 rounded text-sm"
									on:click={() => openVoteModal(proposalAudit)}
								>
									Vote
								</button>
							{/if}
						</div>
					{/each}
				</div>
			{/if}
		</section>
			{:else if selectedGroup && !selectedGroupId}
			<div class="text-center py-8 text-gray-600 bg-white rounded-lg shadow">
				<p class="text-lg font-semibold mb-2">📝 Governance Not Available</p>
				<p class="text-sm">This fund has native treasury only.</p>
				<p class="text-sm mt-2">You can still view fund proposals in the Funds section.</p>
			</div>
		{:else if selectedGroupId}
			<div class="text-center py-8 text-gray-600 bg-white rounded-lg shadow">
				<p>Loading fund information...</p>
			</div>
		{:else}
			<div class="text-center py-8 text-gray-600 bg-white rounded-lg shadow">
				<p>Please select a fund to view governance data.</p>
			</div>
		{/if}
	{/if}
</main>

<!-- Vote Modal -->
{#if showVoteModal && selectedProposal && canVote}
	<FormDialog label="Vote on Proposal" busy={loading} dismiss={() => showVoteModal = false}>
		<div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
			<div class="mt-3 text-center">
				<h3 class="text-lg leading-6 font-medium text-gray-900">Vote on Proposal</h3>
				<div class="mt-2 px-7 py-3">
					<p class="text-sm text-gray-500 mb-4">
						Proposal #{selectedProposal.proposal.proposalId}
					</p>
					<p class="text-sm text-gray-700 mb-4">{selectedProposal.proposal.purpose}</p>
					<div class="flex justify-center space-x-4">
						<button
							class="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-6 rounded"
							on:click={() => handleVote(true)}
							disabled={loading}
						>
							Approve
						</button>
						<button
							class="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-6 rounded"
							on:click={() => handleVote(false)}
							disabled={loading}
						>
							Reject
						</button>
					</div>
				</div>
				<div class="items-center px-4 py-3">
					<button
						class="px-4 py-2 bg-gray-500 text-white text-base font-medium rounded-md w-full shadow-sm hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300"
						on:click={() => (showVoteModal = false)}
					>
						Cancel
					</button>
				</div>
			</div>
		</div>
	</FormDialog>
{/if}
