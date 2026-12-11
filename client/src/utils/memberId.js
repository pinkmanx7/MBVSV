// Shared helpers for member numbers / serial numbers.
//
// The member number stored on each member (e.g. "MBVS-0122") is the single
// source of truth for a member's serial number. The S.No shown in the Members
// Directory, Birthday & Anniversary lists, reports, exports and printouts is
// therefore derived from that same number so every screen agrees.

export const MEMBER_NO_PREFIX = 'MBVS-';
export const MEMBER_NO_PAD = 4;

// Numeric part of a member number, e.g. "MBVS-0122" -> 122.
export const getMemberSerial = (memberNo) => {
  const match = String(memberNo || '').match(/(\d+)\s*$/);
  return match ? parseInt(match[1], 10) : null;
};

// Normalised member id, with an optional fallback built from a serial number.
export const formatMemberNo = (memberNo, fallbackSerial = null) => {
  const value = String(memberNo || '').trim();
  if (value) return value;
  if (fallbackSerial === null || fallbackSerial === undefined) return '';
  return `${MEMBER_NO_PREFIX}${String(fallbackSerial).padStart(MEMBER_NO_PAD, '0')}`;
};

// S.No for a row: the member's own serial number. Only falls back to the row
// position when the member has no member number yet (e.g. an unsaved row).
export const getMemberSno = (memberNo, rowIndex = 0) => {
  const serial = getMemberSerial(memberNo);
  return serial !== null ? serial : rowIndex + 1;
};
