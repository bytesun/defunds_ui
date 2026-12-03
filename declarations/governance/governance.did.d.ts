import type { Principal } from '@dfinity/principal';
import type { ActorMethod } from '@dfinity/agent';
import type { IDL } from '@dfinity/candid';

export interface Asset {
  'constraints' : [] | [string],
  'tokenIdentifier' : [] | [string],
  'assetId' : bigint,
  'createdAt' : bigint,
  'description' : string,
  'groupId' : bigint,
  'category' : AssetCategory,
  'assetType' : AssetType,
  'canisterId' : [] | [string],
}
export type AssetCategory = { 'native' : null } |
  { 'external' : null };
export type AssetType = { 'other' : null } |
  { 'equipment' : null } |
  { 'cash' : null } |
  { 'grant' : null };
export interface Authorization {
  'hash' : string,
  'issuedAt' : bigint,
  'proposalId' : bigint,
}
export interface Group {
  'active' : boolean,
  'name' : string,
  'createdAt' : bigint,
  'createdBy' : Principal,
  'description' : string,
  'groupId' : bigint,
}
export interface GroupMember {
  'principal' : Principal,
  'active' : boolean,
  'joinedAt' : bigint,
  'groupId' : bigint,
  'roles' : Array<Role>,
}
export interface Proposal {
  'status' : ProposalStatus,
  'assetId' : bigint,
  'ruleId' : bigint,
  'createdAt' : bigint,
  'createdBy' : Principal,
  'groupId' : bigint,
  'payee' : string,
  'amount' : bigint,
  'purpose' : string,
  'proposalId' : bigint,
  'evidenceHash' : [] | [string],
}
export interface ProposalAudit {
  'votes' : Array<Vote>,
  'rule' : Rule,
  'proposal' : Proposal,
  'authorization' : [] | [Authorization],
}
export type ProposalStatus = { 'pending' : null } |
  { 'approved' : null } |
  { 'rejected' : null } |
  { 'executed' : null };
export type Result = { 'ok' : null } |
  { 'err' : string };
export type Result_1 = { 'ok' : bigint } |
  { 'err' : string };
export type Result_2 = { 'ok' : Authorization } |
  { 'err' : string };
export type Role = { 'admin' : null } |
  { 'observer' : null } |
  { 'voter' : null } |
  { 'proposer' : null };
export interface Rule {
  'threshold' : bigint,
  'assetId' : [] | [bigint],
  'ruleId' : bigint,
  'version' : bigint,
  'groupId' : bigint,
  'quorum' : bigint,
  'timelock' : [] | [bigint],
}
export interface Vote {
  'voter' : Principal,
  'approve' : boolean,
  'votedAt' : bigint,
}
export interface _SERVICE {
  'addMember' : ActorMethod<[bigint, Principal, Array<Role>], Result>,
  'auditAsset' : ActorMethod<[bigint], Array<ProposalAudit>>,
  'auditGroupInfo' : ActorMethod<
    [bigint],
    [] | [
      {
        'totalAssets' : bigint,
        'group' : Group,
        'totalProposals' : bigint,
        'totalMembers' : bigint,
        'totalRules' : bigint,
      }
    ]
  >,
  'auditMember' : ActorMethod<[bigint, Principal], Array<bigint>>,
  'auditProposal' : ActorMethod<[bigint], [] | [ProposalAudit]>,
  'auditSystemInfo' : ActorMethod<
    [],
    {
      'totalAssets' : bigint,
      'rulesVersion' : bigint,
      'totalProposals' : bigint,
      'totalMembers' : bigint,
      'totalGroups' : bigint,
    }
  >,
  'createGroup' : ActorMethod<[string, string], Result_1>,
  'createProposal' : ActorMethod<
    [bigint, bigint, bigint, string, string, [] | [string], bigint],
    Result_1
  >,
  'generateAuthorization' : ActorMethod<[bigint], Result_2>,
  'getGroup' : ActorMethod<[bigint], [] | [Group]>,
  'getGroupAssets' : ActorMethod<[bigint], Array<Asset>>,
  'getGroupMembers' : ActorMethod<[bigint], Array<GroupMember>>,
  'getGroupProposals' : ActorMethod<[bigint], Array<Proposal>>,
  'getGroupRules' : ActorMethod<[bigint], Array<Rule>>,
  'listGroupProposalsAudit' : ActorMethod<
    [bigint, bigint, bigint],
    Array<ProposalAudit>
  >,
  'listGroups' : ActorMethod<[], Array<Group>>,
  'listProposalsAudit' : ActorMethod<[bigint, bigint], Array<ProposalAudit>>,
  'registerAsset' : ActorMethod<
    [
      bigint,
      AssetCategory,
      AssetType,
      string,
      [] | [string],
      [] | [string],
      [] | [string],
    ],
    Result_1
  >,
  'setRule' : ActorMethod<
    [bigint, [] | [bigint], bigint, bigint, [] | [bigint]],
    Result_1
  >,
  'vote' : ActorMethod<[bigint, boolean], Result>,
}
export declare const idlFactory: IDL.InterfaceFactory;
export declare const init: (args: { IDL: typeof IDL }) => IDL.Type[];
