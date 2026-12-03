export const idlFactory = ({ IDL }) => {
  const Role = IDL.Variant({
    'admin' : IDL.Null,
    'observer' : IDL.Null,
    'voter' : IDL.Null,
    'proposer' : IDL.Null,
  });
  const Result = IDL.Variant({ 'ok' : IDL.Null, 'err' : IDL.Text });
  const Vote = IDL.Record({
    'voter' : IDL.Principal,
    'approve' : IDL.Bool,
    'votedAt' : IDL.Int,
  });
  const Rule = IDL.Record({
    'threshold' : IDL.Nat,
    'assetId' : IDL.Opt(IDL.Nat),
    'ruleId' : IDL.Nat,
    'version' : IDL.Nat,
    'groupId' : IDL.Nat,
    'quorum' : IDL.Nat,
    'timelock' : IDL.Opt(IDL.Nat),
  });
  const ProposalStatus = IDL.Variant({
    'pending' : IDL.Null,
    'approved' : IDL.Null,
    'rejected' : IDL.Null,
    'executed' : IDL.Null,
  });
  const Proposal = IDL.Record({
    'status' : ProposalStatus,
    'assetId' : IDL.Nat,
    'ruleId' : IDL.Nat,
    'createdAt' : IDL.Int,
    'createdBy' : IDL.Principal,
    'groupId' : IDL.Nat,
    'payee' : IDL.Text,
    'amount' : IDL.Nat,
    'purpose' : IDL.Text,
    'proposalId' : IDL.Nat,
    'evidenceHash' : IDL.Opt(IDL.Text),
  });
  const Authorization = IDL.Record({
    'hash' : IDL.Text,
    'issuedAt' : IDL.Int,
    'proposalId' : IDL.Nat,
  });
  const ProposalAudit = IDL.Record({
    'votes' : IDL.Vec(Vote),
    'rule' : Rule,
    'proposal' : Proposal,
    'authorization' : IDL.Opt(Authorization),
  });
  const Group = IDL.Record({
    'active' : IDL.Bool,
    'name' : IDL.Text,
    'createdAt' : IDL.Int,
    'createdBy' : IDL.Principal,
    'description' : IDL.Text,
    'groupId' : IDL.Nat,
  });
  const Result_1 = IDL.Variant({ 'ok' : IDL.Nat, 'err' : IDL.Text });
  const Result_2 = IDL.Variant({ 'ok' : Authorization, 'err' : IDL.Text });
  const AssetCategory = IDL.Variant({
    'native' : IDL.Null,
    'external' : IDL.Null,
  });
  const AssetType = IDL.Variant({
    'other' : IDL.Null,
    'equipment' : IDL.Null,
    'cash' : IDL.Null,
    'grant' : IDL.Null,
  });
  const Asset = IDL.Record({
    'constraints' : IDL.Opt(IDL.Text),
    'tokenIdentifier' : IDL.Opt(IDL.Text),
    'assetId' : IDL.Nat,
    'createdAt' : IDL.Int,
    'description' : IDL.Text,
    'groupId' : IDL.Nat,
    'category' : AssetCategory,
    'assetType' : AssetType,
    'canisterId' : IDL.Opt(IDL.Text),
  });
  const GroupMember = IDL.Record({
    'principal' : IDL.Principal,
    'active' : IDL.Bool,
    'joinedAt' : IDL.Int,
    'groupId' : IDL.Nat,
    'roles' : IDL.Vec(Role),
  });
  return IDL.Service({
    'addMember' : IDL.Func(
        [IDL.Nat, IDL.Principal, IDL.Vec(Role)],
        [Result],
        [],
      ),
    'auditAsset' : IDL.Func([IDL.Nat], [IDL.Vec(ProposalAudit)], ['query']),
    'auditGroupInfo' : IDL.Func(
        [IDL.Nat],
        [
          IDL.Opt(
            IDL.Record({
              'totalAssets' : IDL.Nat,
              'group' : Group,
              'totalProposals' : IDL.Nat,
              'totalMembers' : IDL.Nat,
              'totalRules' : IDL.Nat,
            })
          ),
        ],
        ['query'],
      ),
    'auditMember' : IDL.Func(
        [IDL.Nat, IDL.Principal],
        [IDL.Vec(IDL.Nat)],
        ['query'],
      ),
    'auditProposal' : IDL.Func([IDL.Nat], [IDL.Opt(ProposalAudit)], ['query']),
    'auditSystemInfo' : IDL.Func(
        [],
        [
          IDL.Record({
            'totalAssets' : IDL.Nat,
            'rulesVersion' : IDL.Nat,
            'totalProposals' : IDL.Nat,
            'totalMembers' : IDL.Nat,
            'totalGroups' : IDL.Nat,
          }),
        ],
        ['query'],
      ),
    'createGroup' : IDL.Func([IDL.Text, IDL.Text], [Result_1], []),
    'createProposal' : IDL.Func(
        [
          IDL.Nat,
          IDL.Nat,
          IDL.Nat,
          IDL.Text,
          IDL.Text,
          IDL.Opt(IDL.Text),
          IDL.Nat,
        ],
        [Result_1],
        [],
      ),
    'generateAuthorization' : IDL.Func([IDL.Nat], [Result_2], []),
    'getGroup' : IDL.Func([IDL.Nat], [IDL.Opt(Group)], ['query']),
    'getGroupAssets' : IDL.Func([IDL.Nat], [IDL.Vec(Asset)], ['query']),
    'getGroupMembers' : IDL.Func([IDL.Nat], [IDL.Vec(GroupMember)], ['query']),
    'getGroupProposals' : IDL.Func([IDL.Nat], [IDL.Vec(Proposal)], ['query']),
    'getGroupRules' : IDL.Func([IDL.Nat], [IDL.Vec(Rule)], ['query']),
    'listGroupProposalsAudit' : IDL.Func(
        [IDL.Nat, IDL.Nat, IDL.Nat],
        [IDL.Vec(ProposalAudit)],
        ['query'],
      ),
    'listGroups' : IDL.Func([], [IDL.Vec(Group)], ['query']),
    'listProposalsAudit' : IDL.Func(
        [IDL.Nat, IDL.Nat],
        [IDL.Vec(ProposalAudit)],
        ['query'],
      ),
    'registerAsset' : IDL.Func(
        [
          IDL.Nat,
          AssetCategory,
          AssetType,
          IDL.Text,
          IDL.Opt(IDL.Text),
          IDL.Opt(IDL.Text),
          IDL.Opt(IDL.Text),
        ],
        [Result_1],
        [],
      ),
    'setRule' : IDL.Func(
        [IDL.Nat, IDL.Opt(IDL.Nat), IDL.Nat, IDL.Nat, IDL.Opt(IDL.Nat)],
        [Result_1],
        [],
      ),
    'vote' : IDL.Func([IDL.Nat, IDL.Bool], [Result], []),
  });
};
export const init = ({ IDL }) => { return []; };
