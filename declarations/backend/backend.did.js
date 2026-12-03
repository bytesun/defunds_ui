export const idlFactory = ({ IDL }) => {
  const Result_4 = IDL.Variant({ 'ok' : IDL.Nat, 'err' : IDL.Text });
  const Currency__1 = IDL.Record({
    'id' : IDL.Text,
    'decimals' : IDL.Nat8,
    'name' : IDL.Text,
    'enabled' : IDL.Bool,
    'ledger' : IDL.Opt(IDL.Principal),
    'symbol' : IDL.Text,
  });
  const Result_16 = IDL.Variant({ 'ok' : Currency__1, 'err' : IDL.Text });
  const Result_2 = IDL.Variant({ 'ok' : IDL.Null, 'err' : IDL.Text });
  const Currency = IDL.Variant({
    'ICP' : IDL.Null,
    'ICRC' : IDL.Text,
    'ckBTC' : IDL.Null,
    'ckETH' : IDL.Null,
    'ckUSDC' : IDL.Null,
  });
  const NewGrant = IDL.Record({
    'title' : IDL.Text,
    'recipient' : IDL.Text,
    'description' : IDL.Text,
    'currency' : Currency,
    'category' : IDL.Text,
    'proofs' : IDL.Vec(IDL.Text),
    'amount' : IDL.Nat64,
  });
  const Result_7 = IDL.Variant({ 'ok' : IDL.Nat64, 'err' : IDL.Text });
  const TreasuryCommitmentStatus = IDL.Variant({
    'awaitingFunding' : IDL.Null,
    'paid' : IDL.Nat64,
    'reconciliationRequired' : IDL.Record({ 'createdAt' : IDL.Nat64 }),
    'committed' : IDL.Null,
    'paying' : IDL.Record({ 'createdAt' : IDL.Nat64 }),
  });
  const TreasuryCommitment = IDL.Record({
    'status' : TreasuryCommitmentStatus,
    'createdAt' : IDL.Int,
    'grantId' : IDL.Nat,
    'updatedAt' : IDL.Int,
    'currency' : Currency,
    'amount' : IDL.Nat64,
  });
  const Result_8 = IDL.Variant({ 'ok' : TreasuryCommitment, 'err' : IDL.Text });
  const AIStrategy = IDL.Variant({
    'conservative' : IDL.Null,
    'aggressive' : IDL.Null,
    'custom' : IDL.Null,
    'balanced' : IDL.Null,
  });
  const AIProposalEvaluation = IDL.Record({
    'evaluatedAt' : IDL.Int,
    'reasoning' : IDL.Text,
    'score' : IDL.Nat,
    'recommendation' : IDL.Variant({
      'reject' : IDL.Null,
      'review' : IDL.Null,
      'approve' : IDL.Null,
    }),
    'proposalId' : IDL.Nat,
  });
  const Member = IDL.Record({
    'principal' : IDL.Principal,
    'votingPower' : IDL.Nat,
    'name' : IDL.Text,
  });
  const GroupFund = IDL.Record({
    'id' : IDL.Nat,
    'creator' : IDL.Principal,
    'members' : IDL.Vec(Member),
    'balance' : IDL.Nat,
    'name' : IDL.Text,
    'createdAt' : IDL.Int,
    'description' : IDL.Text,
    'currency' : Currency,
    'account' : IDL.Vec(IDL.Nat8),
    'isPublic' : IDL.Bool,
    'proposals' : IDL.Vec(IDL.Nat),
  });
  const AIAgentConfig = IDL.Record({
    'riskTolerance' : IDL.Nat,
    'strategy' : AIStrategy,
    'enabled' : IDL.Bool,
    'autoApproveThreshold' : IDL.Nat,
    'maxAllocationPct' : IDL.Nat,
  });
  const AIAgentFund = IDL.Record({
    'lastRunAt' : IDL.Opt(IDL.Int),
    'evaluations' : IDL.Vec(AIProposalEvaluation),
    'groupFund' : GroupFund,
    'agentConfig' : AIAgentConfig,
  });
  const Result_30 = IDL.Variant({ 'ok' : AIAgentFund, 'err' : IDL.Text });
  const Result_29 = IDL.Variant({ 'ok' : GroupFund, 'err' : IDL.Text });
  const GroupProposal = IDL.Record({
    'id' : IDL.Nat,
    'status' : IDL.Variant({
      'active' : IDL.Null,
      'rejected' : IDL.Null,
      'executed' : IDL.Null,
      'accepted' : IDL.Null,
    }),
    'noVotes' : IDL.Vec(IDL.Principal),
    'title' : IDL.Text,
    'yesVotes' : IDL.Vec(IDL.Principal),
    'createdAt' : IDL.Int,
    'recipient' : IDL.Principal,
    'description' : IDL.Text,
    'groupId' : IDL.Nat,
    'amount' : IDL.Nat,
  });
  const Result_28 = IDL.Variant({ 'ok' : GroupProposal, 'err' : IDL.Text });
  const Status = IDL.Variant({
    'review' : IDL.Null,
    'cancelled' : IDL.Null,
    'expired' : IDL.Null,
    'submitted' : IDL.Null,
    'voting' : IDL.Null,
    'released' : IDL.Null,
    'approved' : IDL.Null,
    'rejected' : IDL.Null,
  });
  const VoteType = IDL.Variant({ 'reject' : IDL.Null, 'approve' : IDL.Null });
  const Vote = IDL.Record({
    'voteType' : VoteType,
    'grantId' : IDL.Int,
    'voterId' : IDL.Principal,
    'votePower' : IDL.Nat64,
    'timestamp' : IDL.Int,
  });
  const VotingStatus = IDL.Record({
    'startTime' : IDL.Int,
    'rejectVotePower' : IDL.Nat64,
    'endTime' : IDL.Int,
    'votes' : IDL.Vec(Vote),
    'approvalVotePower' : IDL.Nat64,
    'totalVotePower' : IDL.Nat64,
  });
  const Comment = IDL.Record({
    'content' : IDL.Text,
    'authorId' : IDL.Principal,
    'timestamp' : IDL.Int,
  });
  const Grant = IDL.Record({
    'applicant' : IDL.Principal,
    'grantStatus' : Status,
    'title' : IDL.Text,
    'submitime' : IDL.Int,
    'recipient' : IDL.Text,
    'votingStatus' : IDL.Opt(VotingStatus),
    'description' : IDL.Text,
    'grantId' : IDL.Int,
    'currency' : Currency,
    'category' : IDL.Text,
    'proofs' : IDL.Vec(IDL.Text),
    'comments' : IDL.Vec(Comment),
    'amount' : IDL.Nat64,
  });
  const Network = IDL.Record({
    'id' : IDL.Text,
    'name' : IDL.Text,
    'enabled' : IDL.Bool,
    'family' : IDL.Variant({
      'evm' : IDL.Null,
      'icp' : IDL.Null,
      'solana' : IDL.Null,
      'other' : IDL.Null,
      'bitcoin' : IDL.Null,
    }),
  });
  const Token = IDL.Record({
    'id' : IDL.Nat,
    'decimals' : IDL.Nat8,
    'verified' : IDL.Bool,
    'source' : IDL.Text,
    'contract' : IDL.Text,
    'name' : IDL.Text,
    'network' : IDL.Text,
    'enabled' : IDL.Bool,
    'assetKey' : IDL.Text,
    'revision' : IDL.Nat,
    'standard' : IDL.Text,
    'symbol' : IDL.Text,
  });
  const Result_27 = IDL.Variant({
    'ok' : IDL.Record({
      'canManage' : IDL.Bool,
      'networks' : IDL.Vec(Network),
      'canPublish' : IDL.Bool,
      'tokens' : IDL.Vec(Token),
      'customIds' : IDL.Vec(IDL.Nat),
    }),
    'err' : IDL.Text,
  });
  const Result_26 = IDL.Variant({
    'ok' : IDL.Vec(Currency__1),
    'err' : IDL.Text,
  });
  const DecisionInput = IDL.Record({
    'action' : IDL.Variant({
      'add' : IDL.Null,
      'review' : IDL.Null,
      'exit' : IDL.Null,
      'hold' : IDL.Null,
      'reduce' : IDL.Null,
    }),
    'investmentRevision' : IDL.Nat,
    'rationale' : IDL.Text,
    'policyRevision' : IDL.Nat,
    'investmentId' : IDL.Nat,
    'reviewAt' : IDL.Int,
  });
  const Rules = IDL.Record({
    'maxWeight' : IDL.Nat,
    'shock' : IDL.Nat,
    'thesis' : IDL.Text,
    'staleDays' : IDL.Nat,
  });
  const Policy = IDL.Record({
    'at' : IDL.Int,
    'by' : IDL.Principal,
    'fundId' : IDL.Nat,
    'revision' : IDL.Nat,
    'rules' : Rules,
  });
  const Decision = IDL.Record({
    'at' : IDL.Int,
    'by' : IDL.Principal,
    'id' : IDL.Nat,
    'fundId' : IDL.Nat,
    'input' : DecisionInput,
    'policy' : IDL.Opt(Policy),
  });
  const Input = IDL.Record({
    'investmentRevision' : IDL.Nat,
    'decisionId' : IDL.Nat,
    'conclusion' : IDL.Text,
    'nextReviewAt' : IDL.Opt(IDL.Int),
    'policyRevision' : IDL.Nat,
    'nextAction' : IDL.Text,
    'outcome' : IDL.Variant({
      'close' : IDL.Null,
      'adjust' : IDL.Null,
      'maintain' : IDL.Null,
    }),
    'expectedRevision' : IDL.Nat,
  });
  const Review = IDL.Record({
    'at' : IDL.Int,
    'by' : IDL.Principal,
    'id' : IDL.Nat,
    'investmentRevision' : IDL.Nat,
    'fundId' : IDL.Nat,
    'policyRevision' : IDL.Nat,
    'input' : Input,
    'revision' : IDL.Nat,
  });
  const Result_25 = IDL.Variant({
    'ok' : IDL.Record({
      'decision' : Decision,
      'reviews' : IDL.Vec(Review),
      'latestReview' : IDL.Opt(Review),
    }),
    'err' : IDL.Text,
  });
  const Result_24 = IDL.Variant({
    'ok' : IDL.Vec(
      IDL.Record({
        'closed' : IDL.Bool,
        'decisionId' : IDL.Nat,
        'investmentId' : IDL.Nat,
        'reviewAt' : IDL.Opt(IDL.Int),
        'revision' : IDL.Nat,
      })
    ),
    'err' : IDL.Text,
  });
  const Result_23 = IDL.Variant({
    'ok' : IDL.Record({
      'decisions' : IDL.Vec(Decision),
      'policyCount' : IDL.Nat,
      'policies' : IDL.Vec(Policy),
      'policy' : IDL.Opt(Policy),
      'decisionCount' : IDL.Nat,
    }),
    'err' : IDL.Text,
  });
  const Kind = IDL.Variant({
    'chainAccount' : IDL.Record({ 'network' : IDL.Text, 'address' : IDL.Text }),
    'other' : IDL.Text,
    'hardwareWallet' : IDL.Text,
    'bank' : IDL.Text,
    'cash' : IDL.Text,
    'storage' : IDL.Text,
    'walletAccount' : IDL.Record({
      'network' : IDL.Text,
      'address' : IDL.Text,
      'parentId' : IDL.Nat,
    }),
    'smartContract' : IDL.Text,
    'brokerage' : IDL.Text,
    'blockchain' : IDL.Text,
    'multiChainWallet' : IDL.Record({
      'reference' : IDL.Text,
      'accounts' : IDL.Vec(
        IDL.Record({ 'network' : IDL.Text, 'address' : IDL.Text })
      ),
    }),
    'wallet' : IDL.Record({
      'owner' : IDL.Principal,
      'subaccount' : IDL.Opt(IDL.Vec(IDL.Nat8)),
    }),
    'exchange' : IDL.Text,
    'custodian' : IDL.Text,
  });
  const Location = IDL.Record({
    'id' : IDL.Nat,
    'kind' : Kind,
    'name' : IDL.Text,
    'createdAt' : IDL.Int,
    'fundId' : IDL.Nat,
    'enabled' : IDL.Bool,
    'revision' : IDL.Nat,
  });
  const HoldingStatus = IDL.Variant({
    'disposed' : IDL.Null,
    'held' : IDL.Null,
    'locked' : IDL.Null,
  });
  const AssetRef = IDL.Record({
    'assetId' : IDL.Nat,
    'network' : IDL.Text,
    'canisterId' : IDL.Principal,
  });
  const Valuation = IDL.Record({
    'at' : IDL.Int,
    'decimals' : IDL.Nat8,
    'performedBy' : IDL.Principal,
    'currency' : IDL.Text,
    'amount' : IDL.Nat,
    'quantityRevision' : IDL.Nat,
  });
  const Asset = IDL.Record({
    'id' : IDL.Nat,
    'status' : HoldingStatus,
    'decimals' : IDL.Nat8,
    'source' : IDL.Opt(AssetRef),
    'name' : IDL.Text,
    'createdAt' : IDL.Int,
    'unit' : IDL.Text,
    'valuation' : IDL.Opt(Valuation),
    'fundId' : IDL.Nat,
    'quantity' : IDL.Nat,
    'category' : IDL.Text,
    'revision' : IDL.Nat,
    'quantityRevision' : IDL.Nat,
    'archived' : IDL.Bool,
  });
  const Definition = IDL.Variant({ 'asset' : IDL.Nat, 'currency' : IDL.Text });
  const Position = IDL.Record({
    'decimals' : IDL.Nat8,
    'asset' : Asset,
    'name' : IDL.Text,
    'unit' : IDL.Text,
    'locationId' : IDL.Nat,
    'definition' : Definition,
  });
  const Result_22 = IDL.Variant({
    'ok' : IDL.Record({
      'canWrite' : IDL.Bool,
      'locations' : IDL.Vec(Location),
      'linkedEventIds' : IDL.Vec(IDL.Nat),
      'currencies' : IDL.Vec(Currency__1),
      'positions' : IDL.Vec(Position),
    }),
    'err' : IDL.Text,
  });
  const Result_21 = IDL.Variant({
    'ok' : IDL.Vec(IDL.Principal),
    'err' : IDL.Text,
  });
  const Result_20 = IDL.Variant({
    'ok' : IDL.Record({
      'owner' : IDL.Principal,
      'subaccount' : IDL.Vec(IDL.Nat8),
    }),
    'err' : IDL.Text,
  });
  const Balance = IDL.Record({
    'balance' : IDL.Variant({ 'ok' : IDL.Nat, 'err' : IDL.Text }),
    'currency' : Currency__1,
    'checkedAt' : IDL.Int,
  });
  const Result_19 = IDL.Variant({ 'ok' : IDL.Vec(Balance), 'err' : IDL.Text });
  const Result_18 = IDL.Variant({
    'ok' : IDL.Vec(
      IDL.Record({ 'currency' : Currency__1, 'proposal' : GroupProposal })
    ),
    'err' : IDL.Text,
  });
  const IcrcPayoutStatus = IDL.Variant({
    'paid' : IDL.Nat64,
    'reconciliationRequired' : IDL.Nat64,
    'paying' : IDL.Nat64,
  });
  const Result_17 = IDL.Variant({
    'ok' : IDL.Opt(IcrcPayoutStatus),
    'err' : IDL.Text,
  });
  const Donation = IDL.Record({
    'donorId' : IDL.Principal,
    'blockIndex' : IDL.Nat64,
    'currency' : Currency,
    'timestamp' : IDL.Int,
    'isConfirmed' : IDL.Bool,
    'amount' : IDL.Nat64,
  });
  const IcrcDonationReceipt = IDL.Record({
    'decimals' : IDL.Nat8,
    'rate' : IDL.Nat64,
    'score' : IDL.Nat64,
    'blockIndex' : IDL.Nat,
    'ledger' : IDL.Principal,
    'timestamp' : IDL.Int,
    'amount' : IDL.Nat64,
    'donor' : IDL.Principal,
  });
  const PowerChange = IDL.Record({
    'source' : Donation,
    'timestamp' : IDL.Int,
    'amount' : IDL.Nat64,
  });
  const VotingPower = IDL.Record({
    'userId' : IDL.Principal,
    'totalPower' : IDL.Nat64,
    'powerHistory' : IDL.Vec(PowerChange),
  });
  const Metadata = IDL.Record({
    'moneyDecimals' : IDL.Nat8,
    'decimals' : IDL.Nat8,
    'name' : IDL.Text,
    'unit' : IDL.Text,
    'currency' : IDL.Text,
    'assetName' : IDL.Text,
    'currencyId' : IDL.Text,
    'definition' : Definition,
  });
  const Trade = IDL.Record({
    'fee' : IDL.Nat,
    'locationId' : IDL.Nat,
    'quantity' : IDL.Nat,
    'amount' : IDL.Nat,
  });
  const Action = IDL.Variant({
    'buy' : Trade,
    'expense' : IDL.Nat,
    'opening' : IDL.Record({
      'locationId' : IDL.Nat,
      'quantity' : IDL.Nat,
      'amount' : IDL.Nat,
    }),
    'sell' : Trade,
    'valuation' : IDL.Record({ 'source' : IDL.Text, 'amount' : IDL.Nat }),
    'income' : IDL.Record({ 'fee' : IDL.Nat, 'amount' : IDL.Nat }),
    'transfer' : IDL.Record({
      'to' : IDL.Nat,
      'fee' : IDL.Nat,
      'from' : IDL.Nat,
      'quantity' : IDL.Nat,
    }),
  });
  const Operation__3 = IDL.Variant({
    'create' : Metadata,
    'record' : IDL.Record({
      'id' : IDL.Nat,
      'action' : Action,
      'note' : IDL.Text,
      'expectedRevision' : IDL.Nat,
    }),
  });
  const Event__1 = IDL.Record({
    'at' : IDL.Int,
    'id' : IDL.Nat,
    'fundId' : IDL.Nat,
    'performedBy' : IDL.Principal,
    'operation' : Operation__3,
    'investmentId' : IDL.Nat,
  });
  const Result_15 = IDL.Variant({ 'ok' : IDL.Vec(Event__1), 'err' : IDL.Text });
  const Valuation__1 = IDL.Record({
    'at' : IDL.Int,
    'source' : IDL.Text,
    'performedBy' : IDL.Principal,
    'quantity' : IDL.Nat,
    'amount' : IDL.Nat,
  });
  const Account = IDL.Record({ 'locationId' : IDL.Nat, 'quantity' : IDL.Nat });
  const Investment = IDL.Record({
    'id' : IDL.Nat,
    'realized' : IDL.Int,
    'proceeds' : IDL.Nat,
    'metadata' : Metadata,
    'cost' : IDL.Nat,
    'expenses' : IDL.Nat,
    'createdAt' : IDL.Int,
    'createdBy' : IDL.Principal,
    'valuation' : IDL.Opt(Valuation__1),
    'fundId' : IDL.Nat,
    'accounts' : IDL.Vec(Account),
    'income' : IDL.Nat,
    'quantity' : IDL.Nat,
    'revision' : IDL.Nat,
    'invested' : IDL.Nat,
  });
  const Result_14 = IDL.Variant({
    'ok' : IDL.Vec(Investment),
    'err' : IDL.Text,
  });
  const Operation__1 = IDL.Variant({
    'addLocation' : IDL.Record({ 'kind' : Kind, 'name' : IDL.Text }),
    'updateLocation' : IDL.Record({
      'id' : IDL.Nat,
      'name' : IDL.Text,
      'enabled' : IDL.Bool,
      'expectedRevision' : IDL.Nat,
    }),
    'setLocationNetwork' : IDL.Record({
      'id' : IDL.Nat,
      'network' : IDL.Text,
      'address' : IDL.Text,
      'expectedRevision' : IDL.Nat,
    }),
    'bind' : IDL.Record({
      'assetId' : IDL.Nat,
      'locationId' : IDL.Nat,
      'expectedRevision' : IDL.Nat,
      'definition' : Definition,
    }),
    'move' : IDL.Record({
      'fee' : IDL.Nat,
      'note' : IDL.Text,
      'sourceRevision' : IDL.Nat,
      'sourceId' : IDL.Nat,
      'quantity' : IDL.Nat,
      'targetId' : IDL.Nat,
      'targetRevision' : IDL.Nat,
    }),
    'addWalletAccount' : IDL.Record({
      'id' : IDL.Nat,
      'network' : IDL.Text,
      'address' : IDL.Text,
      'expectedRevision' : IDL.Nat,
    }),
    'create' : IDL.Record({
      'note' : IDL.Text,
      'locationId' : IDL.Nat,
      'quantity' : IDL.Nat,
      'definition' : Definition,
    }),
    'materializeWalletAccount' : IDL.Record({
      'id' : IDL.Nat,
      'network' : IDL.Text,
      'address' : IDL.Text,
      'expectedRevision' : IDL.Nat,
    }),
  });
  const Movement = IDL.Record({
    'at' : IDL.Int,
    'id' : IDL.Nat,
    'fee' : IDL.Nat,
    'targetEventId' : IDL.Nat,
    'note' : IDL.Text,
    'sourceEventId' : IDL.Nat,
    'sourceId' : IDL.Nat,
    'fundId' : IDL.Nat,
    'performedBy' : IDL.Principal,
    'quantity' : IDL.Nat,
    'targetId' : IDL.Nat,
  });
  const Binding = IDL.Record({
    'at' : IDL.Int,
    'assetId' : IDL.Nat,
    'fundId' : IDL.Nat,
    'locationId' : IDL.Nat,
    'performedBy' : IDL.Principal,
    'definition' : Definition,
  });
  const Reply = IDL.Variant({
    'movement' : Movement,
    'position' : Binding,
    'location' : Location,
  });
  const Receipt = IDL.Record({
    'at' : IDL.Int,
    'requestId' : IDL.Text,
    'fundId' : IDL.Nat,
    'operation' : Operation__1,
    'caller' : IDL.Principal,
    'reply' : Reply,
  });
  const Result_13 = IDL.Variant({ 'ok' : IDL.Vec(Receipt), 'err' : IDL.Text });
  const Result_12 = IDL.Variant({ 'ok' : IDL.Vec(Asset), 'err' : IDL.Text });
  const Change = IDL.Variant({
    'reverse' : IDL.Nat,
    'decrease' : IDL.Nat,
    'valuation' : IDL.Record({
      'decimals' : IDL.Nat8,
      'currency' : IDL.Text,
      'amount' : IDL.Nat,
    }),
    'archive' : IDL.Bool,
    'details' : IDL.Record({
      'status' : HoldingStatus,
      'name' : IDL.Text,
      'category' : IDL.Text,
    }),
    'increase' : IDL.Nat,
  });
  const EventKind = IDL.Variant({ 'opening' : IDL.Null, 'change' : Change });
  const Event = IDL.Record({
    'at' : IDL.Int,
    'id' : IDL.Nat,
    'after' : Asset,
    'assetId' : IDL.Nat,
    'kind' : EventKind,
    'note' : IDL.Text,
    'fundId' : IDL.Nat,
    'performedBy' : IDL.Principal,
    'delta' : IDL.Int,
  });
  const Result_9 = IDL.Variant({ 'ok' : IDL.Vec(Event), 'err' : IDL.Text });
  const ManagerEvent = IDL.Record({
    'at' : IDL.Int,
    'principal' : IDL.Principal,
    'fundId' : IDL.Nat,
    'granted' : IDL.Bool,
    'performedBy' : IDL.Principal,
  });
  const Result_11 = IDL.Variant({
    'ok' : IDL.Vec(ManagerEvent),
    'err' : IDL.Text,
  });
  const Result_10 = IDL.Variant({
    'ok' : IDL.Record({
      'next' : IDL.Opt(IDL.Nat),
      'entries' : IDL.Vec(Receipt),
    }),
    'err' : IDL.Text,
  });
  const Result_6 = IDL.Variant({
    'ok' : IDL.Vec(AIProposalEvaluation),
    'err' : IDL.Text,
  });
  const Input__1 = IDL.Record({
    'decimals' : IDL.Nat8,
    'verified' : IDL.Bool,
    'source' : IDL.Text,
    'contract' : IDL.Text,
    'name' : IDL.Text,
    'network' : IDL.Text,
    'enabled' : IDL.Bool,
    'assetKey' : IDL.Text,
    'standard' : IDL.Text,
    'symbol' : IDL.Text,
  });
  const Result_5 = IDL.Variant({ 'ok' : Token, 'err' : IDL.Text });
  const Result_3 = IDL.Variant({ 'ok' : Investment, 'err' : IDL.Text });
  const Operation__2 = IDL.Variant({
    'decision' : DecisionInput,
    'policy' : IDL.Record({ 'expectedRevision' : IDL.Nat, 'rules' : Rules }),
  });
  const Result_1 = IDL.Variant({ 'ok' : Reply, 'err' : IDL.Text });
  const NewAsset = IDL.Record({
    'decimals' : IDL.Nat8,
    'source' : IDL.Opt(AssetRef),
    'name' : IDL.Text,
    'note' : IDL.Text,
    'unit' : IDL.Text,
    'quantity' : IDL.Nat,
    'category' : IDL.Text,
  });
  const Operation = IDL.Variant({
    'create' : NewAsset,
    'change' : IDL.Record({
      'assetId' : IDL.Nat,
      'note' : IDL.Text,
      'change' : Change,
      'expectedRevision' : IDL.Nat,
    }),
  });
  const Result = IDL.Variant({ 'ok' : Asset, 'err' : IDL.Text });
  return IDL.Service({
    'addConcilMember' : IDL.Func([IDL.Principal], [Result_4], []),
    'addFundLedgerCurrency' : IDL.Func(
        [IDL.Nat, IDL.Principal],
        [Result_16],
        [],
      ),
    'addFundManualCurrency' : IDL.Func(
        [IDL.Nat, IDL.Text, IDL.Text, IDL.Nat8],
        [Result_16],
        [],
      ),
    'addGrantComment' : IDL.Func([IDL.Nat, IDL.Text], [Result_4], []),
    'addGroupMember' : IDL.Func(
        [IDL.Nat, IDL.Text, IDL.Principal, IDL.Nat],
        [Result_2],
        [],
      ),
    'applyGrant' : IDL.Func([NewGrant], [Result_4], []),
    'cancelGrant' : IDL.Func([IDL.Nat], [Result_4], []),
    'cancelGroupProposal' : IDL.Func([IDL.Nat, IDL.Nat], [Result_2], []),
    'claimGrant' : IDL.Func([IDL.Nat], [Result_7], []),
    'commitApprovedGrant' : IDL.Func([IDL.Nat], [Result_8], []),
    'confirmDonation' : IDL.Func([IDL.Nat64], [Result_4], []),
    'createAIAgentFund' : IDL.Func(
        [IDL.Text, IDL.Text, IDL.Bool, AIStrategy, IDL.Nat, IDL.Nat, IDL.Nat],
        [Result_30],
        [],
      ),
    'createGroup' : IDL.Func(
        [IDL.Text, IDL.Text, IDL.Bool, Currency],
        [Result_29],
        [],
      ),
    'createGroupProposal' : IDL.Func(
        [IDL.Nat, IDL.Text, IDL.Text, IDL.Principal, IDL.Nat],
        [Result_28],
        [],
      ),
    'createGroupProposalWithCurrency' : IDL.Func(
        [IDL.Nat, IDL.Text, IDL.Text, IDL.Principal, IDL.Nat, IDL.Text],
        [Result_28],
        [],
      ),
    'donate' : IDL.Func([IDL.Nat64, Currency, IDL.Nat64], [Result_4], []),
    'donateIcrc' : IDL.Func([Currency, IDL.Nat, IDL.Nat64], [Result_4], []),
    'finalizeGrantVoting' : IDL.Func([IDL.Nat], [Result_4], []),
    'getAIAgentFund' : IDL.Func([IDL.Nat], [IDL.Opt(AIAgentFund)], ['query']),
    'getAllAIAgentFunds' : IDL.Func([], [IDL.Vec(AIAgentFund)], ['query']),
    'getAllGrants' : IDL.Func([], [IDL.Vec(Grant)], ['query']),
    'getAllGroups' : IDL.Func([], [IDL.Vec(GroupFund)], ['query']),
    'getAllProposals' : IDL.Func([], [IDL.Vec(GroupProposal)], ['query']),
    'getConcilMembers' : IDL.Func([], [IDL.Vec(IDL.Principal)], ['query']),
    'getDonorCredit' : IDL.Func([IDL.Text], [IDL.Opt(IDL.Nat)], ['query']),
    'getExchangeRates' : IDL.Func(
        [],
        [IDL.Vec(IDL.Tuple(IDL.Text, IDL.Nat64))],
        ['query'],
      ),
    'getFundAssetCatalog' : IDL.Func([IDL.Nat], [Result_27], ['query']),
    'getFundCurrencies' : IDL.Func([IDL.Nat], [Result_26], ['query']),
    'getFundInvestmentReviewHistory' : IDL.Func(
        [IDL.Nat, IDL.Nat, IDL.Nat, IDL.Nat],
        [Result_25],
        ['query'],
      ),
    'getFundInvestmentReviewQueue' : IDL.Func(
        [IDL.Nat],
        [Result_24],
        ['query'],
      ),
    'getFundInvestmentStrategy' : IDL.Func([IDL.Nat], [Result_23], ['query']),
    'getFundLocationPortfolio' : IDL.Func([IDL.Nat], [Result_22], ['query']),
    'getFundPortfolioManagers' : IDL.Func([IDL.Nat], [Result_21], ['query']),
    'getFundTreasuryAccount' : IDL.Func([IDL.Nat], [Result_20], ['query']),
    'getFundTreasuryBalances' : IDL.Func([IDL.Nat], [Result_19], []),
    'getGlobalAssetCatalog' : IDL.Func(
        [],
        [
          IDL.Record({
            'canManage' : IDL.Bool,
            'networks' : IDL.Vec(Network),
            'tokens' : IDL.Vec(Token),
          }),
        ],
        ['query'],
      ),
    'getGovernancePower' : IDL.Func(
        [IDL.Principal],
        [IDL.Opt(IDL.Nat64)],
        ['query'],
      ),
    'getGrant' : IDL.Func([IDL.Nat], [IDL.Opt(Grant)], ['query']),
    'getGrantComments' : IDL.Func([IDL.Nat], [IDL.Vec(Comment)], ['query']),
    'getGrantTreasuryCommitment' : IDL.Func(
        [IDL.Nat],
        [IDL.Opt(TreasuryCommitment)],
        ['query'],
      ),
    'getGrantVotingSnapshot' : IDL.Func(
        [IDL.Nat],
        [
          IDL.Opt(
            IDL.Record({
              'eligibleVoterCount' : IDL.Nat,
              'legacyRawWeighting' : IDL.Bool,
              'createdAt' : IDL.Int,
              'totalVotingPower' : IDL.Nat64,
              'approvalPercentage' : IDL.Nat,
              'minVotePercentage' : IDL.Nat,
              'minPowerPercentage' : IDL.Nat,
            })
          ),
        ],
        ['query'],
      ),
    'getGrantVotingStatus' : IDL.Func(
        [IDL.Nat],
        [IDL.Opt(VotingStatus)],
        ['query'],
      ),
    'getGrants' : IDL.Func(
        [IDL.Vec(Status), IDL.Nat],
        [IDL.Vec(Grant)],
        ['query'],
      ),
    'getGroup' : IDL.Func([IDL.Nat], [IDL.Opt(GroupFund)], ['query']),
    'getGroupProposals' : IDL.Func(
        [IDL.Nat],
        [IDL.Vec(GroupProposal)],
        ['query'],
      ),
    'getGroupProposalsWithCurrency' : IDL.Func(
        [IDL.Nat],
        [Result_18],
        ['query'],
      ),
    'getIcrcGrantPayoutState' : IDL.Func([IDL.Nat], [Result_17], ['query']),
    'getMainFundDonationTotalsByCurrency' : IDL.Func(
        [],
        [IDL.Vec(IDL.Tuple(IDL.Text, IDL.Nat))],
        ['query'],
      ),
    'getMainFundGovernancePolicy' : IDL.Func(
        [],
        [IDL.Nat, IDL.Nat, IDL.Nat, IDL.Nat],
        ['query'],
      ),
    'getMainFundIcpTreasuryState' : IDL.Func(
        [],
        [
          IDL.Record({
            'balance' : IDL.Nat64,
            'reserved' : IDL.Nat64,
            'available' : IDL.Nat64,
          }),
        ],
        [],
      ),
    'getMyAIAgentFunds' : IDL.Func([], [IDL.Vec(AIAgentFund)], ['query']),
    'getMyDonations' : IDL.Func([], [IDL.Vec(Donation)], ['query']),
    'getMyGrants' : IDL.Func([], [IDL.Vec(Grant)], ['query']),
    'getMyGroups' : IDL.Func([], [IDL.Vec(GroupFund)], ['query']),
    'getMyIcrcDonationReceipts' : IDL.Func(
        [],
        [IDL.Vec(IcrcDonationReceipt)],
        ['query'],
      ),
    'getProposal' : IDL.Func([IDL.Nat], [IDL.Opt(GroupProposal)], ['query']),
    'getPublicAIAgentFunds' : IDL.Func([], [IDL.Vec(AIAgentFund)], ['query']),
    'getPublicGroups' : IDL.Func([], [IDL.Vec(GroupFund)], ['query']),
    'getTotalDonations' : IDL.Func([], [IDL.Nat64], ['query']),
    'getTotalVotingPower' : IDL.Func([], [IDL.Nat64], ['query']),
    'getTreasuryCommitments' : IDL.Func(
        [],
        [IDL.Vec(TreasuryCommitment)],
        ['query'],
      ),
    'getVotingPolicy' : IDL.Func([], [IDL.Nat, IDL.Nat, IDL.Nat], ['query']),
    'getVotingPower' : IDL.Func(
        [IDL.Principal],
        [IDL.Opt(VotingPower)],
        ['query'],
      ),
    'importGlobalAsset' : IDL.Func([IDL.Nat, IDL.Nat], [Result_16], []),
    'isConcilMember' : IDL.Func([IDL.Principal], [IDL.Bool], ['query']),
    'joinGroup' : IDL.Func([IDL.Nat], [Result_2], []),
    'listFundInvestmentHistory' : IDL.Func(
        [IDL.Nat, IDL.Nat, IDL.Nat, IDL.Nat],
        [Result_15],
        ['query'],
      ),
    'listFundInvestments' : IDL.Func(
        [IDL.Nat, IDL.Nat, IDL.Nat],
        [Result_14],
        ['query'],
      ),
    'listFundLocationHistory' : IDL.Func(
        [IDL.Nat, IDL.Nat, IDL.Nat],
        [Result_13],
        ['query'],
      ),
    'listFundPortfolioAssets' : IDL.Func(
        [IDL.Nat, IDL.Nat, IDL.Nat, IDL.Bool],
        [Result_12],
        ['query'],
      ),
    'listFundPortfolioHistory' : IDL.Func(
        [IDL.Nat, IDL.Nat, IDL.Nat, IDL.Nat],
        [Result_9],
        ['query'],
      ),
    'listFundPortfolioManagerHistory' : IDL.Func(
        [IDL.Nat, IDL.Nat, IDL.Nat],
        [Result_11],
        ['query'],
      ),
    'listRecentFundLocationHistory' : IDL.Func(
        [IDL.Nat, IDL.Opt(IDL.Nat), IDL.Nat],
        [Result_10],
        ['query'],
      ),
    'listRecentFundPortfolioHistory' : IDL.Func(
        [IDL.Nat, IDL.Nat, IDL.Nat, IDL.Nat],
        [Result_9],
        ['query'],
      ),
    'reconcileIcpGrantPayout' : IDL.Func(
        [IDL.Nat, IDL.Opt(IDL.Nat64)],
        [Result_8],
        [],
      ),
    'reconcileIcrcGrantPayout' : IDL.Func([IDL.Nat, IDL.Nat64], [Result_7], []),
    'rejectGrant' : IDL.Func([IDL.Nat], [Result_4], []),
    'removeConcilMember' : IDL.Func([IDL.Principal], [Result_4], []),
    'removeGroupMember' : IDL.Func([IDL.Nat, IDL.Principal], [Result_2], []),
    'runAIEvaluation' : IDL.Func([IDL.Nat], [Result_6], []),
    'saveFundCustomAsset' : IDL.Func(
        [IDL.Nat, IDL.Opt(IDL.Nat), IDL.Nat, Input__1],
        [Result_5],
        [],
      ),
    'saveGlobalAsset' : IDL.Func(
        [IDL.Opt(IDL.Nat), IDL.Nat, Input__1],
        [Result_5],
        [],
      ),
    'setAIAgentConfig' : IDL.Func(
        [IDL.Nat, AIStrategy, IDL.Nat, IDL.Nat, IDL.Nat, IDL.Bool],
        [Result_2],
        [],
      ),
    'setFundCurrencyEnabled' : IDL.Func(
        [IDL.Nat, IDL.Text, IDL.Bool],
        [Result_2],
        [],
      ),
    'setFundPortfolioManager' : IDL.Func(
        [IDL.Nat, IDL.Principal, IDL.Bool],
        [Result_2],
        [],
      ),
    'setIcrcLedgerGovernanceRate' : IDL.Func(
        [IDL.Principal, IDL.Nat64],
        [Result_2],
        [],
      ),
    'startGrantVoting' : IDL.Func([IDL.Nat], [Result_4], []),
    'startReview' : IDL.Func([IDL.Nat], [Result_4], []),
    'updateExchangeRates' : IDL.Func([Currency, IDL.Nat64], [Result_4], []),
    'updateGroup' : IDL.Func(
        [IDL.Nat, IDL.Text, IDL.Text, IDL.Bool],
        [Result_2],
        [],
      ),
    'updateGroupMemberName' : IDL.Func(
        [IDL.Nat, IDL.Principal, IDL.Text],
        [Result_2],
        [],
      ),
    'updateGroupMemberVotingPower' : IDL.Func(
        [IDL.Nat, IDL.Principal, IDL.Nat],
        [Result_2],
        [],
      ),
    'updateMainFundGovernancePolicy' : IDL.Func(
        [IDL.Nat, IDL.Nat, IDL.Nat, IDL.Nat],
        [Result_4],
        [],
      ),
    'updateVotingPolicy' : IDL.Func(
        [IDL.Nat, IDL.Nat, IDL.Nat],
        [Result_4],
        [],
      ),
    'voteOnGrant' : IDL.Func([IDL.Nat, VoteType], [Result_4], []),
    'voteOnProposal' : IDL.Func([IDL.Nat, IDL.Nat, IDL.Bool], [Result_2], []),
    'writeFundInvestment' : IDL.Func(
        [IDL.Nat, IDL.Text, Operation__3],
        [Result_3],
        [],
      ),
    'writeFundInvestmentReview' : IDL.Func(
        [IDL.Nat, IDL.Text, Input],
        [Result_2],
        [],
      ),
    'writeFundInvestmentStrategy' : IDL.Func(
        [IDL.Nat, IDL.Text, Operation__2],
        [Result_2],
        [],
      ),
    'writeFundLocationPortfolio' : IDL.Func(
        [IDL.Nat, IDL.Text, Operation__1],
        [Result_1],
        [],
      ),
    'writeFundPortfolio' : IDL.Func(
        [IDL.Nat, IDL.Text, Operation],
        [Result],
        [],
      ),
  });
};
export const init = ({ IDL }) => { return []; };
