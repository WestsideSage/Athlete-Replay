import { describe, it, expect } from "vitest";
import {
  createIntakeDraft,
  deleteIntakeDraft,
  getIntakeDraftById,
  listIntakeDrafts,
  updateIntakeDraft,
} from "../src/db/queries/intake-drafts";
import type { NewIntakeDraft } from "../src/db/schema";

const minimalDraft: NewIntakeDraft = {
  email: "draft@example.com",
  currentStep: 2,
  payload: {
    firstName: "Jordan",
    lastName: "Rivera",
    email: "draft@example.com",
    division: "D2",
    classYear: "2027",
  },
};

describe("intake drafts CRUD", () => {
  it("creates and retrieves a draft by id", async () => {
    const created = await createIntakeDraft(minimalDraft);
    expect(created.id).toBeTruthy();
    expect(created.currentStep).toBe(2);

    const found = await getIntakeDraftById(created.id);
    expect(found).toBeDefined();
    expect(found!.payload.firstName).toBe("Jordan");
  });

  it("lists drafts ordered by updatedAt descending", async () => {
    await createIntakeDraft({ ...minimalDraft, email: "a@example.com" });
    await createIntakeDraft({ ...minimalDraft, email: "b@example.com" });
    const list = await listIntakeDrafts();
    expect(list).toHaveLength(2);
    expect(list[0]!.updatedAt >= list[1]!.updatedAt).toBe(true);
  });

  it("updates a draft and advances updatedAt", async () => {
    const created = await createIntakeDraft(minimalDraft);
    await new Promise((resolve) => setTimeout(resolve, 50));
    const updated = await updateIntakeDraft(created.id, {
      currentStep: 4,
      payload: {
        ...created.payload,
        geographicPreferences: ["PNW", "West Coast"],
      },
    });
    expect(updated?.currentStep).toBe(4);
    expect(updated?.payload.geographicPreferences).toEqual(["PNW", "West Coast"]);
    expect(updated!.updatedAt > created.updatedAt).toBe(true);
  });

  it("deletes a draft", async () => {
    const created = await createIntakeDraft(minimalDraft);
    const deleted = await deleteIntakeDraft(created.id);
    expect(deleted).toBe(true);

    const found = await getIntakeDraftById(created.id);
    expect(found).toBeUndefined();
  });
});
