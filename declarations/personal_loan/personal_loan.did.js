export const idlFactory = ({ IDL }) => {
  const R = IDL.Variant({ 'ok' : IDL.Null, 'err' : IDL.Text });
  const R_1 = IDL.Variant({ 'ok' : IDL.Nat, 'err' : IDL.Text });
  const CurrencyDefinition = IDL.Record({
    'decimals' : IDL.Nat,
    'code' : IDL.Text,
    'kind' : IDL.Text,
    'symbol' : IDL.Text,
  });
  const AssetReference = IDL.Record({
    'network' : IDL.Text,
    'address' : IDL.Text,
    'standard' : IDL.Text,
  });
  const Balance = IDL.Record({
    'totalRepaidCents' : IDL.Nat,
    'totalBorrowedCents' : IDL.Nat,
    'outstandingCents' : IDL.Nat,
  });
  const R_12 = IDL.Variant({ 'ok' : Balance, 'err' : IDL.Text });
  const FundingCancellationRequest = IDL.Record({
    'createdAt' : IDL.Int,
    'loanId' : IDL.Nat,
    'entryId' : IDL.Nat,
    'requestedBy' : IDL.Principal,
  });
  const R_11 = IDL.Variant({
    'ok' : IDL.Vec(FundingCancellationRequest),
    'err' : IDL.Text,
  });
  const LoanStatus = IDL.Variant({
    'closed' : IDL.Null,
    'active' : IDL.Null,
    'readyToClose' : IDL.Null,
    'fundingPending' : IDL.Null,
    'rejected' : IDL.Null,
    'proposed' : IDL.Null,
  });
  const Loan = IDL.Record({
    'id' : IDL.Nat,
    'status' : LoanStatus,
    'note' : IDL.Text,
    'createdAt' : IDL.Int,
    'createdBy' : IDL.Principal,
    'interestRateBps' : IDL.Nat,
    'borrower' : IDL.Principal,
    'originalAmountCents' : IDL.Nat,
    'closureRequestedBy' : IDL.Opt(IDL.Principal),
    'updatedAt' : IDL.Int,
    'clientRequestId' : IDL.Text,
    'lender' : IDL.Principal,
    'dueAt' : IDL.Opt(IDL.Int),
  });
  const R_10 = IDL.Variant({ 'ok' : Loan, 'err' : IDL.Text });
  const R_9 = IDL.Variant({ 'ok' : AssetReference, 'err' : IDL.Text });
  const R_8 = IDL.Variant({ 'ok' : IDL.Text, 'err' : IDL.Text });
  const R_7 = IDL.Variant({ 'ok' : CurrencyDefinition, 'err' : IDL.Text });
  const EntryStatus = IDL.Variant({
    'disputed' : IDL.Null,
    'pendingFunding' : IDL.Null,
    'rejected' : IDL.Null,
    'pendingTerms' : IDL.Null,
    'confirmed' : IDL.Null,
    'pendingConfirmation' : IDL.Null,
  });
  const EntryKind = IDL.Variant({
    'additionalBorrowing' : IDL.Null,
    'repayment' : IDL.Null,
    'reversal' : IDL.Nat,
    'initialBorrowing' : IDL.Null,
  });
  const Entry = IDL.Record({
    'id' : IDL.Nat,
    'status' : EntryStatus,
    'method' : IDL.Text,
    'kind' : EntryKind,
    'note' : IDL.Text,
    'createdAt' : IDL.Int,
    'effectiveAt' : IDL.Opt(IDL.Int),
    'confirmedBy' : IDL.Opt(IDL.Principal),
    'loanId' : IDL.Nat,
    'amountCents' : IDL.Nat,
    'updatedAt' : IDL.Int,
    'clientRequestId' : IDL.Text,
    'fundingDeclaredBy' : IDL.Opt(IDL.Principal),
    'proposedBy' : IDL.Principal,
  });
  const R_6 = IDL.Variant({ 'ok' : IDL.Vec(Entry), 'err' : IDL.Text });
  const EventKind = IDL.Variant({
    'repaymentConfirmed' : IDL.Null,
    'entryWithdrawn' : IDL.Null,
    'reversalConfirmed' : IDL.Null,
    'loanClosed' : IDL.Null,
    'repaymentSubmitted' : IDL.Null,
    'fundingConfirmed' : IDL.Null,
    'entryDisputed' : IDL.Null,
    'additionalBorrowingRejected' : IDL.Null,
    'loanRejected' : IDL.Null,
    'closureRequested' : IDL.Null,
    'reversalRequested' : IDL.Null,
    'loanProposed' : IDL.Null,
    'additionalBorrowingAccepted' : IDL.Null,
    'loanAccepted' : IDL.Null,
    'fundingCancelled' : IDL.Null,
    'additionalBorrowingRequested' : IDL.Null,
    'fundingCancellationRequested' : IDL.Null,
    'fundingDeclared' : IDL.Null,
  });
  const LoanEvent = IDL.Record({
    'at' : IDL.Int,
    'id' : IDL.Nat,
    'kind' : EventKind,
    'loanId' : IDL.Nat,
    'entryId' : IDL.Opt(IDL.Nat),
    'performedBy' : IDL.Principal,
  });
  const R_5 = IDL.Variant({ 'ok' : IDL.Vec(LoanEvent), 'err' : IDL.Text });
  const R_4 = IDL.Variant({
    'ok' : IDL.Vec(IDL.Tuple(IDL.Text, AssetReference)),
    'err' : IDL.Text,
  });
  const R_3 = IDL.Variant({
    'ok' : IDL.Vec(CurrencyDefinition),
    'err' : IDL.Text,
  });
  const R_2 = IDL.Variant({ 'ok' : IDL.Bool, 'err' : IDL.Text });
  return IDL.Service({
    'acceptAdditionalBorrowing' : IDL.Func([IDL.Nat, IDL.Nat], [R], []),
    'acceptLoan' : IDL.Func([IDL.Nat], [R_1], []),
    'confirmClosure' : IDL.Func([IDL.Nat], [R], []),
    'confirmFunding' : IDL.Func([IDL.Nat, IDL.Nat], [R], []),
    'confirmRepayment' : IDL.Func([IDL.Nat, IDL.Nat], [R], []),
    'confirmReversal' : IDL.Func([IDL.Nat, IDL.Nat], [R], []),
    'createPersonalLoan' : IDL.Func(
        [
          IDL.Principal,
          IDL.Principal,
          IDL.Nat,
          IDL.Opt(IDL.Int),
          IDL.Text,
          IDL.Text,
        ],
        [R_1],
        [],
      ),
    'createPersonalLoanWithAsset' : IDL.Func(
        [
          IDL.Principal,
          IDL.Principal,
          IDL.Nat,
          CurrencyDefinition,
          IDL.Opt(IDL.Int),
          IDL.Text,
          IDL.Text,
        ],
        [R_1],
        [],
      ),
    'createPersonalLoanWithCurrency' : IDL.Func(
        [
          IDL.Principal,
          IDL.Principal,
          IDL.Nat,
          IDL.Text,
          IDL.Opt(IDL.Int),
          IDL.Text,
          IDL.Text,
        ],
        [R_1],
        [],
      ),
    'createPersonalLoanWithReference' : IDL.Func(
        [
          IDL.Principal,
          IDL.Principal,
          IDL.Nat,
          CurrencyDefinition,
          AssetReference,
          IDL.Opt(IDL.Int),
          IDL.Text,
          IDL.Text,
        ],
        [R_1],
        [],
      ),
    'declareFunding' : IDL.Func([IDL.Nat, IDL.Nat, IDL.Int, IDL.Text], [R], []),
    'deleteMyCurrency' : IDL.Func([IDL.Text], [R], []),
    'disputeEntry' : IDL.Func([IDL.Nat, IDL.Nat], [R], []),
    'getBalance' : IDL.Func([IDL.Nat], [R_12], ['query']),
    'getFundingCancellationRequests' : IDL.Func([IDL.Nat], [R_11], ['query']),
    'getLoan' : IDL.Func([IDL.Nat], [R_10], ['query']),
    'getLoanAssetReference' : IDL.Func([IDL.Nat], [R_9], ['query']),
    'getLoanCurrency' : IDL.Func([IDL.Nat], [R_8], ['query']),
    'getLoanCurrencyDefinition' : IDL.Func([IDL.Nat], [R_7], ['query']),
    'getLoanEntries' : IDL.Func([IDL.Nat], [R_6], ['query']),
    'getLoanEvents' : IDL.Func([IDL.Nat, IDL.Nat, IDL.Nat], [R_5], ['query']),
    'getMyAssetReferences' : IDL.Func([], [R_4], ['query']),
    'getMyCurrencies' : IDL.Func([], [R_3], ['query']),
    'getMyLoans' : IDL.Func([], [IDL.Vec(Loan)], ['query']),
    'rejectAdditionalBorrowing' : IDL.Func([IDL.Nat, IDL.Nat], [R], []),
    'rejectLoan' : IDL.Func([IDL.Nat], [R], []),
    'requestAdditionalBorrowing' : IDL.Func(
        [IDL.Nat, IDL.Nat, IDL.Text, IDL.Text],
        [R_1],
        [],
      ),
    'requestClosure' : IDL.Func([IDL.Nat], [R], []),
    'requestFundingCancellation' : IDL.Func([IDL.Nat, IDL.Nat], [R_2], []),
    'requestReversal' : IDL.Func(
        [IDL.Nat, IDL.Nat, IDL.Text, IDL.Text],
        [R_1],
        [],
      ),
    'submitRepayment' : IDL.Func(
        [IDL.Nat, IDL.Nat, IDL.Int, IDL.Text, IDL.Text, IDL.Text],
        [R_1],
        [],
      ),
    'upsertMyCurrency' : IDL.Func([CurrencyDefinition], [R], []),
    'upsertMyCurrencyWithReference' : IDL.Func(
        [CurrencyDefinition, AssetReference],
        [R],
        [],
      ),
    'withdrawFundingCancellationRequest' : IDL.Func(
        [IDL.Nat, IDL.Nat],
        [R],
        [],
      ),
    'withdrawPendingEntry' : IDL.Func([IDL.Nat, IDL.Nat], [R], []),
  });
};
export const init = ({ IDL }) => { return []; };
