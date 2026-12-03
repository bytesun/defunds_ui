import type { Principal } from '@dfinity/principal';
import type { ActorMethod } from '@dfinity/agent';
import type { IDL } from '@dfinity/candid';

export interface AIAgentConfig {
  'riskTolerance' : bigint,
  'strategy' : AIStrategy,
  'enabled' : boolean,
  'autoApproveThreshold' : bigint,
  'maxAllocationPct' : bigint,
}
export interface AIAgentFund {
  'lastRunAt' : [] | [bigint],
  'evaluations' : Array<AIProposalEvaluation>,
  'groupFund' : GroupFund,
  'agentConfig' : AIAgentConfig,
}
export interface AIProposalEvaluation {
  'evaluatedAt' : bigint,
  'reasoning' : string,
  'score' : bigint,
  'recommendation' : { 'reject' : null } |
    { 'review' : null } |
    { 'approve' : null },
  'proposalId' : bigint,
}
export type AIStrategy = { 'conservative' : null } |
  { 'aggressive' : null } |
  { 'custom' : null } |
  { 'balanced' : null };
export interface Account { 'locationId' : bigint, 'quantity' : bigint }
export type Action = { 'buy' : Trade } |
  { 'expense' : bigint } |
  {
    'opening' : {
      'locationId' : bigint,
      'quantity' : bigint,
      'amount' : bigint,
    }
  } |
  { 'sell' : Trade } |
  { 'valuation' : { 'source' : string, 'amount' : bigint } } |
  { 'income' : { 'fee' : bigint, 'amount' : bigint } } |
  {
    'transfer' : {
      'to' : bigint,
      'fee' : bigint,
      'from' : bigint,
      'quantity' : bigint,
    }
  };
export interface Asset {
  'id' : bigint,
  'status' : HoldingStatus,
  'decimals' : number,
  'source' : [] | [AssetRef],
  'name' : string,
  'createdAt' : bigint,
  'unit' : string,
  'valuation' : [] | [Valuation],
  'fundId' : bigint,
  'quantity' : bigint,
  'category' : string,
  'revision' : bigint,
  'quantityRevision' : bigint,
  'archived' : boolean,
}
export interface AssetRef {
  'assetId' : bigint,
  'network' : string,
  'canisterId' : Principal,
}
export interface Balance {
  'balance' : { 'ok' : bigint } |
    { 'err' : string },
  'currency' : Currency__1,
  'checkedAt' : bigint,
}
export interface Binding {
  'at' : bigint,
  'assetId' : bigint,
  'fundId' : bigint,
  'locationId' : bigint,
  'performedBy' : Principal,
  'definition' : Definition,
}
export type Change = { 'reverse' : bigint } |
  { 'decrease' : bigint } |
  {
    'valuation' : {
      'decimals' : number,
      'currency' : string,
      'amount' : bigint,
    }
  } |
  { 'archive' : boolean } |
  {
    'details' : {
      'status' : HoldingStatus,
      'name' : string,
      'category' : string,
    }
  } |
  { 'increase' : bigint };
export interface Comment {
  'content' : string,
  'authorId' : Principal,
  'timestamp' : bigint,
}
export type Currency = { 'ICP' : null } |
  { 'ICRC' : string } |
  { 'ckBTC' : null } |
  { 'ckETH' : null } |
  { 'ckUSDC' : null };
export interface Currency__1 {
  'id' : string,
  'decimals' : number,
  'name' : string,
  'enabled' : boolean,
  'ledger' : [] | [Principal],
  'symbol' : string,
}
export interface Decision {
  'at' : bigint,
  'by' : Principal,
  'id' : bigint,
  'fundId' : bigint,
  'input' : DecisionInput,
  'policy' : [] | [Policy],
}
export interface DecisionInput {
  'action' : { 'add' : null } |
    { 'review' : null } |
    { 'exit' : null } |
    { 'hold' : null } |
    { 'reduce' : null },
  'investmentRevision' : bigint,
  'rationale' : string,
  'policyRevision' : bigint,
  'investmentId' : bigint,
  'reviewAt' : bigint,
}
export type Definition = { 'asset' : bigint } |
  { 'currency' : string };
export interface Donation {
  'donorId' : Principal,
  'blockIndex' : bigint,
  'currency' : Currency,
  'timestamp' : bigint,
  'isConfirmed' : boolean,
  'amount' : bigint,
}
export interface Event {
  'at' : bigint,
  'id' : bigint,
  'after' : Asset,
  'assetId' : bigint,
  'kind' : EventKind,
  'note' : string,
  'fundId' : bigint,
  'performedBy' : Principal,
  'delta' : bigint,
}
export type EventKind = { 'opening' : null } |
  { 'change' : Change };
export interface Event__1 {
  'at' : bigint,
  'id' : bigint,
  'fundId' : bigint,
  'performedBy' : Principal,
  'operation' : Operation__3,
  'investmentId' : bigint,
}
export interface Grant {
  'applicant' : Principal,
  'grantStatus' : Status,
  'title' : string,
  'submitime' : bigint,
  'recipient' : string,
  'votingStatus' : [] | [VotingStatus],
  'description' : string,
  'grantId' : bigint,
  'currency' : Currency,
  'category' : string,
  'proofs' : Array<string>,
  'comments' : Array<Comment>,
  'amount' : bigint,
}
export interface GroupFund {
  'id' : bigint,
  'creator' : Principal,
  'members' : Array<Member>,
  'balance' : bigint,
  'name' : string,
  'createdAt' : bigint,
  'description' : string,
  'currency' : Currency,
  'account' : Uint8Array | number[],
  'isPublic' : boolean,
  'proposals' : Array<bigint>,
}
export interface GroupProposal {
  'id' : bigint,
  'status' : { 'active' : null } |
    { 'rejected' : null } |
    { 'executed' : null } |
    { 'accepted' : null },
  'noVotes' : Array<Principal>,
  'title' : string,
  'yesVotes' : Array<Principal>,
  'createdAt' : bigint,
  'recipient' : Principal,
  'description' : string,
  'groupId' : bigint,
  'amount' : bigint,
}
export type HoldingStatus = { 'disposed' : null } |
  { 'held' : null } |
  { 'locked' : null };
export interface IcrcDonationReceipt {
  'decimals' : number,
  'rate' : bigint,
  'score' : bigint,
  'blockIndex' : bigint,
  'ledger' : Principal,
  'timestamp' : bigint,
  'amount' : bigint,
  'donor' : Principal,
}
export type IcrcPayoutStatus = { 'paid' : bigint } |
  { 'reconciliationRequired' : bigint } |
  { 'paying' : bigint };
export interface Input {
  'investmentRevision' : bigint,
  'decisionId' : bigint,
  'conclusion' : string,
  'nextReviewAt' : [] | [bigint],
  'policyRevision' : bigint,
  'nextAction' : string,
  'outcome' : { 'close' : null } |
    { 'adjust' : null } |
    { 'maintain' : null },
  'expectedRevision' : bigint,
}
export interface Input__1 {
  'decimals' : number,
  'verified' : boolean,
  'source' : string,
  'contract' : string,
  'name' : string,
  'network' : string,
  'enabled' : boolean,
  'assetKey' : string,
  'standard' : string,
  'symbol' : string,
}
export interface Investment {
  'id' : bigint,
  'realized' : bigint,
  'proceeds' : bigint,
  'metadata' : Metadata,
  'cost' : bigint,
  'expenses' : bigint,
  'createdAt' : bigint,
  'createdBy' : Principal,
  'valuation' : [] | [Valuation__1],
  'fundId' : bigint,
  'accounts' : Array<Account>,
  'income' : bigint,
  'quantity' : bigint,
  'revision' : bigint,
  'invested' : bigint,
}
export type Kind = {
    'chainAccount' : { 'network' : string, 'address' : string }
  } |
  { 'other' : string } |
  { 'hardwareWallet' : string } |
  { 'bank' : string } |
  { 'cash' : string } |
  { 'storage' : string } |
  {
    'walletAccount' : {
      'network' : string,
      'address' : string,
      'parentId' : bigint,
    }
  } |
  { 'smartContract' : string } |
  { 'brokerage' : string } |
  { 'blockchain' : string } |
  {
    'multiChainWallet' : {
      'reference' : string,
      'accounts' : Array<{ 'network' : string, 'address' : string }>,
    }
  } |
  {
    'wallet' : {
      'owner' : Principal,
      'subaccount' : [] | [Uint8Array | number[]],
    }
  } |
  { 'exchange' : string } |
  { 'custodian' : string };
export interface Location {
  'id' : bigint,
  'kind' : Kind,
  'name' : string,
  'createdAt' : bigint,
  'fundId' : bigint,
  'enabled' : boolean,
  'revision' : bigint,
}
export interface ManagerEvent {
  'at' : bigint,
  'principal' : Principal,
  'fundId' : bigint,
  'granted' : boolean,
  'performedBy' : Principal,
}
export interface Member {
  'principal' : Principal,
  'votingPower' : bigint,
  'name' : string,
}
export interface Metadata {
  'moneyDecimals' : number,
  'decimals' : number,
  'name' : string,
  'unit' : string,
  'currency' : string,
  'assetName' : string,
  'currencyId' : string,
  'definition' : Definition,
}
export interface Movement {
  'at' : bigint,
  'id' : bigint,
  'fee' : bigint,
  'targetEventId' : bigint,
  'note' : string,
  'sourceEventId' : bigint,
  'sourceId' : bigint,
  'fundId' : bigint,
  'performedBy' : Principal,
  'quantity' : bigint,
  'targetId' : bigint,
}
export interface Network {
  'id' : string,
  'name' : string,
  'enabled' : boolean,
  'family' : { 'evm' : null } |
    { 'icp' : null } |
    { 'solana' : null } |
    { 'other' : null } |
    { 'bitcoin' : null },
}
export interface NewAsset {
  'decimals' : number,
  'source' : [] | [AssetRef],
  'name' : string,
  'note' : string,
  'unit' : string,
  'quantity' : bigint,
  'category' : string,
}
export interface NewGrant {
  'title' : string,
  'recipient' : string,
  'description' : string,
  'currency' : Currency,
  'category' : string,
  'proofs' : Array<string>,
  'amount' : bigint,
}
export type Operation = { 'create' : NewAsset } |
  {
    'change' : {
      'assetId' : bigint,
      'note' : string,
      'change' : Change,
      'expectedRevision' : bigint,
    }
  };
export type Operation__1 = {
    'addLocation' : { 'kind' : Kind, 'name' : string }
  } |
  {
    'updateLocation' : {
      'id' : bigint,
      'name' : string,
      'enabled' : boolean,
      'expectedRevision' : bigint,
    }
  } |
  {
    'setLocationNetwork' : {
      'id' : bigint,
      'network' : string,
      'address' : string,
      'expectedRevision' : bigint,
    }
  } |
  {
    'bind' : {
      'assetId' : bigint,
      'locationId' : bigint,
      'expectedRevision' : bigint,
      'definition' : Definition,
    }
  } |
  {
    'move' : {
      'fee' : bigint,
      'note' : string,
      'sourceRevision' : bigint,
      'sourceId' : bigint,
      'quantity' : bigint,
      'targetId' : bigint,
      'targetRevision' : bigint,
    }
  } |
  {
    'addWalletAccount' : {
      'id' : bigint,
      'network' : string,
      'address' : string,
      'expectedRevision' : bigint,
    }
  } |
  {
    'create' : {
      'note' : string,
      'locationId' : bigint,
      'quantity' : bigint,
      'definition' : Definition,
    }
  } |
  {
    'materializeWalletAccount' : {
      'id' : bigint,
      'network' : string,
      'address' : string,
      'expectedRevision' : bigint,
    }
  };
export type Operation__2 = { 'decision' : DecisionInput } |
  { 'policy' : { 'expectedRevision' : bigint, 'rules' : Rules } };
export type Operation__3 = { 'create' : Metadata } |
  {
    'record' : {
      'id' : bigint,
      'action' : Action,
      'note' : string,
      'expectedRevision' : bigint,
    }
  };
export interface Policy {
  'at' : bigint,
  'by' : Principal,
  'fundId' : bigint,
  'revision' : bigint,
  'rules' : Rules,
}
export interface Position {
  'decimals' : number,
  'asset' : Asset,
  'name' : string,
  'unit' : string,
  'locationId' : bigint,
  'definition' : Definition,
}
export interface PowerChange {
  'source' : Donation,
  'timestamp' : bigint,
  'amount' : bigint,
}
export interface Receipt {
  'at' : bigint,
  'requestId' : string,
  'fundId' : bigint,
  'operation' : Operation__1,
  'caller' : Principal,
  'reply' : Reply,
}
export type Reply = { 'movement' : Movement } |
  { 'position' : Binding } |
  { 'location' : Location };
export type Result = { 'ok' : Asset } |
  { 'err' : string };
export type Result_1 = { 'ok' : Reply } |
  { 'err' : string };
export type Result_10 = {
    'ok' : { 'next' : [] | [bigint], 'entries' : Array<Receipt> }
  } |
  { 'err' : string };
export type Result_11 = { 'ok' : Array<ManagerEvent> } |
  { 'err' : string };
export type Result_12 = { 'ok' : Array<Asset> } |
  { 'err' : string };
export type Result_13 = { 'ok' : Array<Receipt> } |
  { 'err' : string };
export type Result_14 = { 'ok' : Array<Investment> } |
  { 'err' : string };
export type Result_15 = { 'ok' : Array<Event__1> } |
  { 'err' : string };
export type Result_16 = { 'ok' : Currency__1 } |
  { 'err' : string };
export type Result_17 = { 'ok' : [] | [IcrcPayoutStatus] } |
  { 'err' : string };
export type Result_18 = {
    'ok' : Array<{ 'currency' : Currency__1, 'proposal' : GroupProposal }>
  } |
  { 'err' : string };
export type Result_19 = { 'ok' : Array<Balance> } |
  { 'err' : string };
export type Result_2 = { 'ok' : null } |
  { 'err' : string };
export type Result_20 = {
    'ok' : { 'owner' : Principal, 'subaccount' : Uint8Array | number[] }
  } |
  { 'err' : string };
export type Result_21 = { 'ok' : Array<Principal> } |
  { 'err' : string };
export type Result_22 = {
    'ok' : {
      'canWrite' : boolean,
      'locations' : Array<Location>,
      'linkedEventIds' : Array<bigint>,
      'currencies' : Array<Currency__1>,
      'positions' : Array<Position>,
    }
  } |
  { 'err' : string };
export type Result_23 = {
    'ok' : {
      'decisions' : Array<Decision>,
      'policyCount' : bigint,
      'policies' : Array<Policy>,
      'policy' : [] | [Policy],
      'decisionCount' : bigint,
    }
  } |
  { 'err' : string };
export type Result_24 = {
    'ok' : Array<
      {
        'closed' : boolean,
        'decisionId' : bigint,
        'investmentId' : bigint,
        'reviewAt' : [] | [bigint],
        'revision' : bigint,
      }
    >
  } |
  { 'err' : string };
export type Result_25 = {
    'ok' : {
      'decision' : Decision,
      'reviews' : Array<Review>,
      'latestReview' : [] | [Review],
    }
  } |
  { 'err' : string };
export type Result_26 = { 'ok' : Array<Currency__1> } |
  { 'err' : string };
export type Result_27 = {
    'ok' : {
      'canManage' : boolean,
      'networks' : Array<Network>,
      'canPublish' : boolean,
      'tokens' : Array<Token>,
      'customIds' : Array<bigint>,
    }
  } |
  { 'err' : string };
export type Result_28 = { 'ok' : GroupProposal } |
  { 'err' : string };
export type Result_29 = { 'ok' : GroupFund } |
  { 'err' : string };
export type Result_3 = { 'ok' : Investment } |
  { 'err' : string };
export type Result_30 = { 'ok' : AIAgentFund } |
  { 'err' : string };
export type Result_4 = { 'ok' : bigint } |
  { 'err' : string };
export type Result_5 = { 'ok' : Token } |
  { 'err' : string };
export type Result_6 = { 'ok' : Array<AIProposalEvaluation> } |
  { 'err' : string };
export type Result_7 = { 'ok' : bigint } |
  { 'err' : string };
export type Result_8 = { 'ok' : TreasuryCommitment } |
  { 'err' : string };
export type Result_9 = { 'ok' : Array<Event> } |
  { 'err' : string };
export interface Review {
  'at' : bigint,
  'by' : Principal,
  'id' : bigint,
  'investmentRevision' : bigint,
  'fundId' : bigint,
  'policyRevision' : bigint,
  'input' : Input,
  'revision' : bigint,
}
export interface Rules {
  'maxWeight' : bigint,
  'shock' : bigint,
  'thesis' : string,
  'staleDays' : bigint,
}
export type Status = { 'review' : null } |
  { 'cancelled' : null } |
  { 'expired' : null } |
  { 'submitted' : null } |
  { 'voting' : null } |
  { 'released' : null } |
  { 'approved' : null } |
  { 'rejected' : null };
export interface Token {
  'id' : bigint,
  'decimals' : number,
  'verified' : boolean,
  'source' : string,
  'contract' : string,
  'name' : string,
  'network' : string,
  'enabled' : boolean,
  'assetKey' : string,
  'revision' : bigint,
  'standard' : string,
  'symbol' : string,
}
export interface Trade {
  'fee' : bigint,
  'locationId' : bigint,
  'quantity' : bigint,
  'amount' : bigint,
}
export interface TreasuryCommitment {
  'status' : TreasuryCommitmentStatus,
  'createdAt' : bigint,
  'grantId' : bigint,
  'updatedAt' : bigint,
  'currency' : Currency,
  'amount' : bigint,
}
export type TreasuryCommitmentStatus = { 'awaitingFunding' : null } |
  { 'paid' : bigint } |
  { 'reconciliationRequired' : { 'createdAt' : bigint } } |
  { 'committed' : null } |
  { 'paying' : { 'createdAt' : bigint } };
export interface Valuation {
  'at' : bigint,
  'decimals' : number,
  'performedBy' : Principal,
  'currency' : string,
  'amount' : bigint,
  'quantityRevision' : bigint,
}
export interface Valuation__1 {
  'at' : bigint,
  'source' : string,
  'performedBy' : Principal,
  'quantity' : bigint,
  'amount' : bigint,
}
export interface Vote {
  'voteType' : VoteType,
  'grantId' : bigint,
  'voterId' : Principal,
  'votePower' : bigint,
  'timestamp' : bigint,
}
export type VoteType = { 'reject' : null } |
  { 'approve' : null };
export interface VotingPower {
  'userId' : Principal,
  'totalPower' : bigint,
  'powerHistory' : Array<PowerChange>,
}
export interface VotingStatus {
  'startTime' : bigint,
  'rejectVotePower' : bigint,
  'endTime' : bigint,
  'votes' : Array<Vote>,
  'approvalVotePower' : bigint,
  'totalVotePower' : bigint,
}
export interface _SERVICE {
  'addConcilMember' : ActorMethod<[Principal], Result_4>,
  'addFundLedgerCurrency' : ActorMethod<[bigint, Principal], Result_16>,
  'addFundManualCurrency' : ActorMethod<
    [bigint, string, string, number],
    Result_16
  >,
  'addGrantComment' : ActorMethod<[bigint, string], Result_4>,
  'addGroupMember' : ActorMethod<[bigint, string, Principal, bigint], Result_2>,
  'applyGrant' : ActorMethod<[NewGrant], Result_4>,
  'cancelGrant' : ActorMethod<[bigint], Result_4>,
  'cancelGroupProposal' : ActorMethod<[bigint, bigint], Result_2>,
  'claimGrant' : ActorMethod<[bigint], Result_7>,
  'commitApprovedGrant' : ActorMethod<[bigint], Result_8>,
  'confirmDonation' : ActorMethod<[bigint], Result_4>,
  'createAIAgentFund' : ActorMethod<
    [string, string, boolean, AIStrategy, bigint, bigint, bigint],
    Result_30
  >,
  'createGroup' : ActorMethod<[string, string, boolean, Currency], Result_29>,
  'createGroupProposal' : ActorMethod<
    [bigint, string, string, Principal, bigint],
    Result_28
  >,
  'createGroupProposalWithCurrency' : ActorMethod<
    [bigint, string, string, Principal, bigint, string],
    Result_28
  >,
  'donate' : ActorMethod<[bigint, Currency, bigint], Result_4>,
  'donateIcrc' : ActorMethod<[Currency, bigint, bigint], Result_4>,
  'finalizeGrantVoting' : ActorMethod<[bigint], Result_4>,
  'getAIAgentFund' : ActorMethod<[bigint], [] | [AIAgentFund]>,
  'getAllAIAgentFunds' : ActorMethod<[], Array<AIAgentFund>>,
  'getAllGrants' : ActorMethod<[], Array<Grant>>,
  'getAllGroups' : ActorMethod<[], Array<GroupFund>>,
  'getAllProposals' : ActorMethod<[], Array<GroupProposal>>,
  'getConcilMembers' : ActorMethod<[], Array<Principal>>,
  'getDonorCredit' : ActorMethod<[string], [] | [bigint]>,
  'getExchangeRates' : ActorMethod<[], Array<[string, bigint]>>,
  'getFundAssetCatalog' : ActorMethod<[bigint], Result_27>,
  'getFundCurrencies' : ActorMethod<[bigint], Result_26>,
  'getFundInvestmentReviewHistory' : ActorMethod<
    [bigint, bigint, bigint, bigint],
    Result_25
  >,
  'getFundInvestmentReviewQueue' : ActorMethod<[bigint], Result_24>,
  'getFundInvestmentStrategy' : ActorMethod<[bigint], Result_23>,
  'getFundLocationPortfolio' : ActorMethod<[bigint], Result_22>,
  'getFundPortfolioManagers' : ActorMethod<[bigint], Result_21>,
  'getFundTreasuryAccount' : ActorMethod<[bigint], Result_20>,
  'getFundTreasuryBalances' : ActorMethod<[bigint], Result_19>,
  'getGlobalAssetCatalog' : ActorMethod<
    [],
    {
      'canManage' : boolean,
      'networks' : Array<Network>,
      'tokens' : Array<Token>,
    }
  >,
  'getGovernancePower' : ActorMethod<[Principal], [] | [bigint]>,
  'getGrant' : ActorMethod<[bigint], [] | [Grant]>,
  'getGrantComments' : ActorMethod<[bigint], Array<Comment>>,
  'getGrantTreasuryCommitment' : ActorMethod<
    [bigint],
    [] | [TreasuryCommitment]
  >,
  'getGrantVotingSnapshot' : ActorMethod<
    [bigint],
    [] | [
      {
        'eligibleVoterCount' : bigint,
        'legacyRawWeighting' : boolean,
        'createdAt' : bigint,
        'totalVotingPower' : bigint,
        'approvalPercentage' : bigint,
        'minVotePercentage' : bigint,
        'minPowerPercentage' : bigint,
      }
    ]
  >,
  'getGrantVotingStatus' : ActorMethod<[bigint], [] | [VotingStatus]>,
  'getGrants' : ActorMethod<[Array<Status>, bigint], Array<Grant>>,
  'getGroup' : ActorMethod<[bigint], [] | [GroupFund]>,
  'getGroupProposals' : ActorMethod<[bigint], Array<GroupProposal>>,
  'getGroupProposalsWithCurrency' : ActorMethod<[bigint], Result_18>,
  'getIcrcGrantPayoutState' : ActorMethod<[bigint], Result_17>,
  'getMainFundDonationTotalsByCurrency' : ActorMethod<
    [],
    Array<[string, bigint]>
  >,
  'getMainFundGovernancePolicy' : ActorMethod<
    [],
    [bigint, bigint, bigint, bigint]
  >,
  'getMainFundIcpTreasuryState' : ActorMethod<
    [],
    { 'balance' : bigint, 'reserved' : bigint, 'available' : bigint }
  >,
  'getMyAIAgentFunds' : ActorMethod<[], Array<AIAgentFund>>,
  'getMyDonations' : ActorMethod<[], Array<Donation>>,
  'getMyGrants' : ActorMethod<[], Array<Grant>>,
  'getMyGroups' : ActorMethod<[], Array<GroupFund>>,
  'getMyIcrcDonationReceipts' : ActorMethod<[], Array<IcrcDonationReceipt>>,
  'getProposal' : ActorMethod<[bigint], [] | [GroupProposal]>,
  'getPublicAIAgentFunds' : ActorMethod<[], Array<AIAgentFund>>,
  'getPublicGroups' : ActorMethod<[], Array<GroupFund>>,
  'getTotalDonations' : ActorMethod<[], bigint>,
  'getTotalVotingPower' : ActorMethod<[], bigint>,
  'getTreasuryCommitments' : ActorMethod<[], Array<TreasuryCommitment>>,
  'getVotingPolicy' : ActorMethod<[], [bigint, bigint, bigint]>,
  'getVotingPower' : ActorMethod<[Principal], [] | [VotingPower]>,
  'importGlobalAsset' : ActorMethod<[bigint, bigint], Result_16>,
  'isConcilMember' : ActorMethod<[Principal], boolean>,
  'joinGroup' : ActorMethod<[bigint], Result_2>,
  'listFundInvestmentHistory' : ActorMethod<
    [bigint, bigint, bigint, bigint],
    Result_15
  >,
  'listFundInvestments' : ActorMethod<[bigint, bigint, bigint], Result_14>,
  'listFundLocationHistory' : ActorMethod<[bigint, bigint, bigint], Result_13>,
  'listFundPortfolioAssets' : ActorMethod<
    [bigint, bigint, bigint, boolean],
    Result_12
  >,
  'listFundPortfolioHistory' : ActorMethod<
    [bigint, bigint, bigint, bigint],
    Result_9
  >,
  'listFundPortfolioManagerHistory' : ActorMethod<
    [bigint, bigint, bigint],
    Result_11
  >,
  'listRecentFundLocationHistory' : ActorMethod<
    [bigint, [] | [bigint], bigint],
    Result_10
  >,
  'listRecentFundPortfolioHistory' : ActorMethod<
    [bigint, bigint, bigint, bigint],
    Result_9
  >,
  'reconcileIcpGrantPayout' : ActorMethod<[bigint, [] | [bigint]], Result_8>,
  'reconcileIcrcGrantPayout' : ActorMethod<[bigint, bigint], Result_7>,
  'rejectGrant' : ActorMethod<[bigint], Result_4>,
  'removeConcilMember' : ActorMethod<[Principal], Result_4>,
  'removeGroupMember' : ActorMethod<[bigint, Principal], Result_2>,
  'runAIEvaluation' : ActorMethod<[bigint], Result_6>,
  'saveFundCustomAsset' : ActorMethod<
    [bigint, [] | [bigint], bigint, Input__1],
    Result_5
  >,
  'saveGlobalAsset' : ActorMethod<[[] | [bigint], bigint, Input__1], Result_5>,
  'setAIAgentConfig' : ActorMethod<
    [bigint, AIStrategy, bigint, bigint, bigint, boolean],
    Result_2
  >,
  'setFundCurrencyEnabled' : ActorMethod<[bigint, string, boolean], Result_2>,
  'setFundPortfolioManager' : ActorMethod<
    [bigint, Principal, boolean],
    Result_2
  >,
  'setIcrcLedgerGovernanceRate' : ActorMethod<[Principal, bigint], Result_2>,
  'startGrantVoting' : ActorMethod<[bigint], Result_4>,
  'startReview' : ActorMethod<[bigint], Result_4>,
  'updateExchangeRates' : ActorMethod<[Currency, bigint], Result_4>,
  'updateGroup' : ActorMethod<[bigint, string, string, boolean], Result_2>,
  'updateGroupMemberName' : ActorMethod<[bigint, Principal, string], Result_2>,
  'updateGroupMemberVotingPower' : ActorMethod<
    [bigint, Principal, bigint],
    Result_2
  >,
  'updateMainFundGovernancePolicy' : ActorMethod<
    [bigint, bigint, bigint, bigint],
    Result_4
  >,
  'updateVotingPolicy' : ActorMethod<[bigint, bigint, bigint], Result_4>,
  'voteOnGrant' : ActorMethod<[bigint, VoteType], Result_4>,
  'voteOnProposal' : ActorMethod<[bigint, bigint, boolean], Result_2>,
  'writeFundInvestment' : ActorMethod<[bigint, string, Operation__3], Result_3>,
  'writeFundInvestmentReview' : ActorMethod<[bigint, string, Input], Result_2>,
  'writeFundInvestmentStrategy' : ActorMethod<
    [bigint, string, Operation__2],
    Result_2
  >,
  'writeFundLocationPortfolio' : ActorMethod<
    [bigint, string, Operation__1],
    Result_1
  >,
  'writeFundPortfolio' : ActorMethod<[bigint, string, Operation], Result>,
}
export declare const idlFactory: IDL.InterfaceFactory;
export declare const init: (args: { IDL: typeof IDL }) => IDL.Type[];
