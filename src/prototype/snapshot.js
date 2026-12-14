const snapshotFields = [
  "USERS",
  "TASKS",
  "INTERACTIONS",
  "AUDIT",
  "CAMPAIGNS",
  "DOCUMENTS",
  "DOC_VIEWS",
  "VIEWS",
  "UPLOAD",
  "SETTINGS",
  "IMPORTS",
  "SCRIPTS",
  "TEMPLATES",
];
const bookKeys = ["domestic", "intl"];
const roles = ["SUPER", "ADMIN", "RH", "RM", "INVESTOR"];
export const snapshotSheet = "Restore snapshot";

export function snapshot(data) {
  const fields = Object.fromEntries(snapshotFields.map((key) => [key, data[key]]));
  const ds = Object.fromEntries(
    bookKeys.map((key) => {
      const { rows, cols } = data.DATASETS[key];
      return [key, { rows, cols }];
    }),
  );
  return {
    ...fields,
    ds,
    PORTAL_Q: data.PORTAL.queries,
  };
}

export function applySnapshot(data, saved) {
  for (const key of bookKeys) {
    Object.assign(data.DATASETS[key], saved.ds[key]);
  }
  for (const key of snapshotFields) {
    if (saved[key] !== undefined) data[key] = saved[key];
  }
  data.PORTAL.queries = saved.PORTAL_Q;
  data.PORTAL.investor =
    data.DATASETS.domestic.rows.find((row) => row.id === data.PORTAL.investor.id) ??
    data.PORTAL.investor;
}

export function isDemoEmail(value) {
  return typeof value === "string" && /^[^@\s]+@[^@\s]+\.example$/i.test(value);
}

export function snapshotRows(data) {
  const json = JSON.stringify(snapshot(data));
  const chunks = json.match(/[\s\S]{1,12000}/g);
  return [
    ["Samara CSG browser backup", 1],
    ["Part", "Data"],
    ...chunks.map((chunk, index) => [index + 1, chunk]),
  ];
}

const record = (item) => item !== null && typeof item === "object" && !Array.isArray(item);

export function readSnapshot(rows, currentUser, demo) {
  const [, version] = rows[0] ?? [];
  const parts = rows.slice(2);
  if (
    rows[0]?.[0] !== "Samara CSG browser backup" ||
    version !== 1 ||
    !parts.length ||
    parts.some(([part, chunk], index) => part !== index + 1 || typeof chunk !== "string")
  )
    throw new Error("Choose a full workbook exported by this version of the prototype.");

  const saved = JSON.parse(parts.map(([, chunk]) => chunk).join(""));
  if (!record(saved?.USERS) || saved.USERS[currentUser]?.role !== "SUPER") {
    throw new Error("The workbook must include your Super Admin persona.");
  }

  const lists = [
    "TASKS",
    "AUDIT",
    "CAMPAIGNS",
    "DOCUMENTS",
    "DOC_VIEWS",
    "VIEWS",
    "IMPORTS",
    "SCRIPTS",
    "TEMPLATES",
    "PORTAL_Q",
  ];
  const validUsers = Object.entries(saved.USERS).every(
    ([key, user]) =>
      user?.id === key &&
      typeof user.name === "string" &&
      roles.includes(user.role) &&
      isDemoEmail(user.email),
  );
  const validBooks = bookKeys.every((key) => {
    const book = saved.ds?.[key];
    return (
      Array.isArray(book?.rows) &&
      Array.isArray(book.cols) &&
      book.rows.length > 0 &&
      book.rows.every((row) => typeof row?.id === "string" && isDemoEmail(row.email)) &&
      new Set(book.rows.map((row) => row.id)).size === book.rows.length &&
      book.cols.every(
        (col) =>
          typeof col?.key === "string" &&
          typeof col.label === "string" &&
          record(col.access) &&
          (col.type !== "select" || Array.isArray(col.options)),
      ) &&
      demo.DATASETS[key].cols
        .filter((column) => !column.owner && !column.key.startsWith("c_"))
        .every((required) => book.cols.some((column) => column.key === required.key))
    );
  });
  const validConfig =
    record(saved.INTERACTIONS) &&
    record(saved.SETTINGS?.personalCols) &&
    roles.filter((role) => role !== "INVESTOR").every((role) => record(saved.UPLOAD?.[role]));
  if (
    !validUsers ||
    !validBooks ||
    !validConfig ||
    !lists.every((key) => Array.isArray(saved[key]) && saved[key].every(record))
  ) {
    throw new Error(
      "The restore data is incomplete or contains an email outside the dummy .example domain.",
    );
  }
  return saved;
}
