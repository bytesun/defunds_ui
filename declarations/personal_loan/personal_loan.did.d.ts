import type { Principal } from '@dfinity/principal';
import type { ActorMethod } from '@dfinity/agent';
import type { IDL } from '@dfinity/candid';

export interface AssetReference {
  'network' : string,
  'address' : string,
  'standard' : string,
}
export interface Balance {
  'totalRepaidCents' : bigint,
  'totalBorrowedCents' : bigint,
  'outstandingCents' : bigint,
}
export interface CurrencyDefinition {
  'decimals' : bigint,
  'code' : string,
  'kind' : string,
  'symbol' : string,
}
export interface Entry {
  'id' : bigint,
  'status' : EntryStatus,
  'method' : string,
  'kind' : EntryKind,
  'note' : string,
  'createdAt' : bigint,
  'effectiveAt' : [] | [bigint],
  'confirmedBy' : [] | [Principal],
  'loanId' : bigint,
  'amountCents' : bigint,
  'updatedAt' : bigint,
  'clientRequestId' : string,
  'fundingDeclaredBy' : [] | [Principal],
  'proposedBy' : Principal,
}
export type EntryKind = { 'additionalBorrowing' : null } |
  { 'repayment' : null } |
  { 'reversal' : bigint } |
  { 'initialBorrowing' : null };
export type EntryStatus = { 'disputed' : null } |
  { 'pendingFunding' : null } |
  { 'rejected' : null } |
  { 'pendingTerms' : null } |
  { 'confirmed' : null } |
  { 'pendingConfirmation' : null };
export type EventKind = { 'repaymentConfirmed' : null } |
  { 'entryWithdrawn' : null } |
  { 'reversalConfirmed' : null } |
  { 'loanClosed' : null } |
  { 'repaymentSubmitted' : null } |
  { 'fundingConfirmed' : null } |
  { 'entryDisputed' : null } |
  { 'additionalBorrowingRejected' : null } |
  { 'loanRejected' : null } |
  { 'closureRequested' : null } |
  { 'reversalRequested' : null } |
  { 'loanProposed' : null } |
  { 'additionalBorrowingAccepted' : null } |
  { 'loanAccepted' : null } |
  { 'fundingCancelled' : null } |
  { 'additionalBorrowingRequested' : null } |
  { 'fundingCancellationRequested' : null } |
  { 'fundingDeclared' : null };
export interface FundingCancellationRequest {
  'createdAt' : bigint,
  'loanId' : bigint,
  'entryId' : bigint,
  'requestedBy' : Principal,
}
export interface Loan {
  'id' : bigint,
  'status' : LoanStatus,
  'note' : string,
  'createdAt' : bigint,
  'createdBy' : Principal,
  'interestRateBps' : bigint,
  'borrower' : Principal,
  'originalAmountCents' : bigint,
  'closureRequestedBy' : [] | [Principal],
  'updatedAt' : bigint,
  'clientRequestId' : string,
  'lender' : Principal,
  'dueAt' : [] | [bigint],
}
export interface LoanEvent {
  'at' : bigint,
  'id' : bigint,
  'kind' : EventKind,
  'loanId' : bigint,
  'entryId' : [] | [bigint],
  'performedBy' : Principal,
}
export type LoanStatus = { 'closed' : null } |
  { 'active' : null } |
  { 'readyToClose' : null } |
  { 'fundingPending' : null } |
  { 'rejected' : null } |
  { 'proposed' : null };
export type R = { 'ok' : null } |
  { 'err' : string };
export type R_1 = { 'ok' : bigint } |
  { 'err' : string };
export type R_10 = { 'ok' : Loan } |
  { 'err' : string };
export type R_11 = { 'ok' : Array<FundingCancellationRequest> } |
  { 'err' : string };
export type R_12 = { 'ok' : Balance } |
  { 'err' : string };
export type R_2 = { 'ok' : boolean } |
  { 'err' : string };
export type R_3 = { 'ok' : Array<CurrencyDefinition> } |
  { 'err' : string };
export type R_4 = { 'ok' : Array<[string, AssetReference]> } |
  { 'err' : string };
export type R_5 = { 'ok' : Array<LoanEvent> } |
  { 'err' : string };
export type R_6 = { 'ok' : Array<Entry> } |
  { 'err' : string };
export type R_7 = { 'ok' : CurrencyDefinition } |
  { 'err' : string };
export type R_8 = { 'ok' : string } |
  { 'err' : string };
export type R_9 = { 'ok' : AssetReference } |
  { 'err' : string };
export interface _SERVICE {
  'acceptAdditionalBorrowing' : ActorMethod<[bigint, bigint], R>,
  'acceptLoan' : ActorMethod<[bigint], R_1>,
  'confirmClosure' : ActorMethod<[bigint], R>,
  'confirmFunding' : ActorMethod<[bigint, bigint], R>,
  'confirmRepayment' : ActorMethod<[bigint, bigint], R>,
  'confirmReversal' : ActorMethod<[bigint, bigint], R>,
  'createPersonalLoan' : ActorMethod<
    [Principal, Principal, bigint, [] | [bigint], string, string],
    R_1
  >,
  'createPersonalLoanWithAsset' : ActorMethod<
    [
      Principal,
      Principal,
      bigint,
      CurrencyDefinition,
      [] | [bigint],
      string,
      string,
    ],
    R_1
  >,
  'createPersonalLoanWithCurrency' : ActorMethod<
    [Principal, Principal, bigint, string, [] | [bigint], string, string],
    R_1
  >,
  'createPersonalLoanWithReference' : ActorMethod<
    [
      Principal,
      Principal,
      bigint,
      CurrencyDefinition,
      AssetReference,
      [] | [bigint],
      string,
      string,
    ],
    R_1
  >,
  'declareFunding' : ActorMethod<[bigint, bigint, bigint, string], R>,
  'deleteMyCurrency' : ActorMethod<[string], R>,
  'disputeEntry' : ActorMethod<[bigint, bigint], R>,
  'getBalance' : ActorMethod<[bigint], R_12>,
  'getFundingCancellationRequests' : ActorMethod<[bigint], R_11>,
  'getLoan' : ActorMethod<[bigint], R_10>,
  'getLoanAssetReference' : ActorMethod<[bigint], R_9>,
  'getLoanCurrency' : ActorMethod<[bigint], R_8>,
  'getLoanCurrencyDefinition' : ActorMethod<[bigint], R_7>,
  'getLoanEntries' : ActorMethod<[bigint], R_6>,
  'getLoanEvents' : ActorMethod<[bigint, bigint, bigint], R_5>,
  'getMyAssetReferences' : ActorMethod<[], R_4>,
  'getMyCurrencies' : ActorMethod<[], R_3>,
  'getMyLoans' : ActorMethod<[], Array<Loan>>,
  'rejectAdditionalBorrowing' : ActorMethod<[bigint, bigint], R>,
  'rejectLoan' : ActorMethod<[bigint], R>,
  'requestAdditionalBorrowing' : ActorMethod<
    [bigint, bigint, string, string],
    R_1
  >,
  'requestClosure' : ActorMethod<[bigint], R>,
  'requestFundingCancellation' : ActorMethod<[bigint, bigint], R_2>,
  'requestReversal' : ActorMethod<[bigint, bigint, string, string], R_1>,
  'submitRepayment' : ActorMethod<
    [bigint, bigint, bigint, string, string, string],
    R_1
  >,
  'upsertMyCurrency' : ActorMethod<[CurrencyDefinition], R>,
  'upsertMyCurrencyWithReference' : ActorMethod<
    [CurrencyDefinition, AssetReference],
    R
  >,
  'withdrawFundingCancellationRequest' : ActorMethod<[bigint, bigint], R>,
  'withdrawPendingEntry' : ActorMethod<[bigint, bigint], R>,
}
export declare const idlFactory: IDL.InterfaceFactory;
export declare const init: (args: { IDL: typeof IDL }) => IDL.Type[];
