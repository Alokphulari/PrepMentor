import { getAccountStorageKey, readStorage, writeStorage } from "./storage";

const KEY = "prepmentor_company_placement";
export const companyRoundKey = (index) => `round:${index}`;

export function getCompanyProgress(companyId) {
  const all = readStorage(getAccountStorageKey(KEY), {});
  return all[companyId] || { aptitude: false, coding: false, interview: false, typing: false, speaking: false };
}

export function completeCompanyStage(companyId, stage) {
  if (!companyId || !["aptitude", "coding", "interview", "typing", "speaking"].includes(stage)) return;
  const key = getAccountStorageKey(KEY);
  const all = readStorage(key, {});
  writeStorage(key, { ...all, [companyId]: { ...getCompanyProgress(companyId), [stage]: true } });
}
