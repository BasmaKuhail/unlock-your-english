import assert from "node:assert/strict";
import test from "node:test";
import { areResourcesComplete, getResourceStates, getSectionStates } from "../lib/learner/progression.ts";

const sections = ["first", "second", "third"].map((id) => ({ id, isOpen: true }));

test("only the first section is available to a new learner", () => {
  assert.deepEqual(getSectionStates(sections, [], true), ["available", "locked", "locked"]);
});

test("completion unlocks the next section and preserves review access", () => {
  assert.deepEqual(getSectionStates(sections, ["first"], true), ["completed", "available", "locked"]);
  assert.deepEqual(getSectionStates(sections, ["first", "second", "third"], true), ["completed", "completed", "completed"]);
});

test("closed sections cannot be skipped", () => {
  const closed = sections.map((section, index) => ({ ...section, isOpen: index !== 1 }));
  assert.deepEqual(getSectionStates(closed, ["first"], true), ["completed", "locked", "locked"]);
  assert.deepEqual(getSectionStates(closed, ["first", "second", "third"], true), ["completed", "locked", "locked"]);
});

test("admin level restrictions override saved completion", () => {
  assert.deepEqual(getSectionStates(sections, ["first", "second"], false), ["locked", "locked", "locked"]);
});

test("removed section IDs do not unlock unrelated sections", () => {
  assert.deepEqual(getSectionStates(sections, ["removed-section"], true), ["available", "locked", "locked"]);
  assert.deepEqual(getSectionStates([], [], true), []);
});

test("a section completes only after every current resource is finished", () => {
  assert.equal(areResourcesComplete([], []), false);
  assert.equal(areResourcesComplete(["audio", "pdf"], ["audio"]), false);
  assert.equal(areResourcesComplete(["audio", "pdf"], ["audio", "pdf", "removed"]), true);
  assert.equal(areResourcesComplete(["audio", "pdf", "new"], ["audio", "pdf"]), false);
});

test("resources unlock in order and relock when earlier progress is undone", () => {
  const resources = ["text", "audio", "pdf"];
  assert.deepEqual(getResourceStates(resources, []), ["available", "locked", "locked"]);
  assert.deepEqual(getResourceStates(resources, ["text"]), ["completed", "available", "locked"]);
  assert.deepEqual(getResourceStates(resources, ["text", "pdf"]), ["completed", "available", "locked"]);
  assert.deepEqual(getResourceStates(resources, resources), ["completed", "completed", "completed"]);
});

test("undoing an earlier lesson relocks later completed lessons", () => {
  assert.deepEqual(getSectionStates(sections, ["second", "third"], true), ["available", "locked", "locked"]);
  assert.deepEqual(getSectionStates(sections, ["first", "second", "third"], true), ["completed", "completed", "completed"]);
});
