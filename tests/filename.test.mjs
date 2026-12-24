import test from "node:test";
import assert from "node:assert/strict";
import { downloadName } from "../app/filename.mjs";

test("PDF downloads use local DDMMYY and 24-hour HHmm", () => {
  for (const [date, suffix] of [
    [new Date(2026, 11, 24, 12, 40), "241226-1240"],
    [new Date(2027, 0, 1, 0, 0), "010127-0000"],
    [new Date(2026, 2, 5, 17, 4), "050326-1704"],
  ]) {
    assert.equal(downloadName("Form.v2.PDF", date), "Form.v2-" + suffix + ".pdf");
  }
});
