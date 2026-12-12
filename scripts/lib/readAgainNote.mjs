// WHAT A RECEIPT READ AGAIN AFTER AN ERROR CAN AND CANNOT KNOW (the audit's N5,
// re-attacked on 6e60d81b). After a commit answers an error, the end mark, the
// settings copy and the record writer read what they meant to write again and
// compare values: equal to the change, "written"; equal to what was there
// before, "not written"; anything else, "unknown". A comparison of values
// cannot tell WHO wrote them, so two races are inherent, and every such
// receipt says so in this one sentence.
export const READ_AGAIN_NOTE = 'Decided by reading the data again after the error and comparing values, which cannot tell who wrote them: "written" may be someone else\'s identical write, and "not written" may hide a write that landed and was then put back.';
