// Developer-only test runner. Use a clean browser profile. No automation package required.
const frame = document.querySelector("iframe");
const log = document.querySelector("#log");
const key = "unbound-volume-v1";
const doc = () => frame.contentDocument;
const find = (s) => doc().querySelector(s);
const all = (s) => [...doc().querySelectorAll(s)];
const tick = () => new Promise((resolve) => setTimeout(resolve, 30));
const button = (text) =>
  all("button,a").find((b) => b.textContent.includes(text));
function assert(value, name) {
  if (!value) throw Error(name);
  log.textContent += "PASS " + name + "\n";
}
async function until(fn) {
  const start = performance.now();
  while (!fn()) {
    if (performance.now() - start > 7500) throw Error("Timed out: " + fn);
    await tick();
  }
}
async function click(el) {
  if (!el) throw Error("Missing control");
  el.click();
  await tick();
}
async function fill(el, value) {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value").set.call(
    el,
    value,
  );
  el.dispatchEvent(
    new Event(el.tagName === "SELECT" ? "change" : "input", { bubbles: true }),
  );
  await tick();
}
async function open(hash, selector) {
  const loaded = new Promise((resolve) => (frame.onload = resolve));
  // Recreate the document even for direct hash routes.
  frame.src = "/?test=" + performance.now() + "#/" + hash;
  await loaded;
  await until(() => find(selector));
}
async function refresh(selector) {
  const loaded = new Promise((resolve) => (frame.onload = resolve));
  frame.contentWindow.location.reload();
  await loaded;
  await until(() => find(selector));
}
async function measure(name) {
  await doc().fonts.ready;
  await Promise.all(all("img").map((i) => i.decode()));
  for (const w of [360, 390, 768, 1024, 1440]) {
    frame.width = w;
    frame.height = w === 1024 ? 768 : 860;
    await tick();
    const root = doc().documentElement;
    const rect = (el) => el.getBoundingClientRect();
    const footer = rect(find("footer"));
    const pay = find(".paymentBar button");
    const issues = [];
    if (root.scrollWidth > root.clientWidth) issues.push("overflow");
    if (footer.bottom !== frame.contentWindow.innerHeight)
      issues.push("footer");
    if (pay && rect(pay).bottom > footer.top + 1) issues.push("covered Pay");
    for (const el of all("input,select,button,a")) {
      if (
        !el.getAttribute("aria-label") &&
        !el.labels?.length &&
        !el.textContent.trim()
      )
        issues.push("label");
      if (rect(el).height < 43) issues.push(el.tagName + " target");
      if (el.tagName === "BUTTON" && el.scrollWidth > el.clientWidth + 1)
        issues.push("clipped " + el.textContent);
    }
    if (all("img").some((i) => !i.naturalWidth || !i.hasAttribute("alt")))
      issues.push("image");
    assert(!issues.length, name + " " + w + "px " + issues.join(", "));
  }
  frame.width = 390;
}
async function run() {
  await open("checkout", ".empty");
  assert(
    frame.contentWindow.location.hash === "#/bag",
    "empty checkout redirects to bag",
  );
  await open("success", ".empty");
  assert(!find(".receipt"), "direct success cannot fabricate a receipt");
  await open("", ".grid");
  assert(
    all(".grid article").length === 12 && all(".cover img").length === 12,
    "12 cover images",
  );
  await measure("Catalogue");
  await fill(find("[type=search]"), "zzzzz");
  assert(find(".empty"), "empty search");
  await click(button("Clear filters"));
  const sort = find('[aria-label="Sort by"]');
  for (const [v, expected] of [
    ["Price: low to high", "₹249"],
    ["Price: high to low", "₹699"],
    ["Highest discount", "40% off"],
  ]) {
    await fill(sort, v);
    assert(find(".price").textContent.includes(expected), v);
  }
  await fill(sort, "Featured");
  await fill(find('[aria-label="Category"]'), "Gothic");
  assert(all(".grid article").length === 4, "category filter");
  await fill(find('[aria-label="Category"]'), "All categories");
  await click(find(".grid button"));
  await click(find(".grid button"));
  await fill(find(".grid select"), "Hardcover");
  await click(find(".grid button"));
  await click(find("nav a:last-child"));
  await until(() => find(".row"));
  assert(
    all(".row").length === 2 && find("nav strong").textContent === "3",
    "editions and count",
  );
  await measure("Bag");
  await click(find('a[href="#/coupons"]'));
  await until(() => find(".voucher"));
  await measure("Coupons");
  assert(
    find(".voucher h3").textContent === "BOOKWORM15",
    "highest saving wins",
  );
  for (const [code, msg] of [
    ["BAD", "Unknown"],
    ["VOLUME20", "₹702"],
  ]) {
    await fill(find(".entry input"), code);
    await click(find(".entry button"));
    assert(
      find("[role=alert]").textContent.includes(msg),
      "coupon error " + code,
    );
  }
  await fill(find(".entry input"), "bookworm15");
  await click(find(".entry button"));
  await until(() => find(".total"));
  await refresh(".total");
  assert(
    find(".total").textContent.includes("₹1,102") &&
      find("nav strong").textContent === "3",
    "refresh bag with coupon",
  );
  await click(all(".row .plain")[1]);
  assert(
    find("[role=alert]")?.textContent.includes("removed") &&
      find(".total").textContent.includes("₹647"),
    "invalidation after removal",
  );
  await click(button("Dismiss"));
  await click(button("Proceed to checkout"));
  await until(() => find(".paymentBar"));
  const pay = () => find(".paymentBar button");
  assert(pay().disabled, "blank UPI disabled");
  const upi = () => find('[placeholder="reader@upi"]');
  const feedback = () => find("#upi-feedback").textContent;
  for (const app of ["Google Pay", "PhonePe", "Paytm"]) {
    await click(button(app));
    assert(pay().disabled && feedback().includes("reader@upi"), app + " requires ID");
    await fill(upi(), "bad@@upi");
    assert(pay().disabled && feedback().includes("Invalid"), app + " rejects invalid ID");
    await fill(upi(), "reader@upi");
    assert(!pay().disabled && button(app).getAttribute("aria-pressed") === "true",
      app + " accepts ID and stays selected");
    await fill(upi(), "  ");
    assert(pay().disabled, app + " rejects whitespace");
    await fill(upi(), "");
  }
  await fill(upi(), "reader@upi");
  await click(button("Card"));
  assert(pay().disabled, "switching away discards UPI validity");
  await click(button("UPI"));
  assert(pay().disabled && !upi().value, "returning requires a fresh ID");
  await fill(upi(), "reader@upi");
  assert(!pay().disabled, "manual UPI accepts a valid ID");
  await click(button("Add address"));
  assert(pay().disabled, "unsaved address disabled");
  const address = all(".fields input");
  for (const [i, v] of [
    "Ravi Kumar",
    "9000000000",
    "22 Story Lane",
    "Chennai",
    "Tamil Nadu",
    "600004",
  ].entries())
    await fill(address[i], v);
  await click(button("Save address"));
  assert(
    all(".address").length === 2 && all(".address input")[1].checked,
    "new address selected",
  );
  await click(all(".address input")[0]);
  await click(button("Edit"));
  assert(pay().disabled, "editing locks payment");
  await click(button("Cancel"));
  await click(button("Card"));
  const fields = all(".fields input");
  for (const [i, value] of ["4111111111111111", "1235", "123"].entries())
    await fill(fields[i], value);
  assert(
    pay().disabled && fields[0].value === "4111 1111 1111 1111",
    "card incomplete and grouped",
  );
  await fill(fields[3], "Meera Rao");
  assert(!pay().disabled, "valid mock card");
  await measure("Checkout");
  await click(button("Net banking"));
  assert(pay().disabled, "bank required");
  await click(button("HDFC Bank"));
  assert(!pay().disabled, "bank selected");
  await click(button("Cash on delivery"));
  assert(!pay().disabled, "COD selected");
  await refresh(".paymentBar");
  assert(
    pay().disabled && !localStorage.getItem(key).includes("4111"),
    "payment reset on refresh",
  );
  await fill(upi(), "fail@upi");
  await click(button("Google Pay"));
  assert(upi().value === "fail@upi", "app selection cannot bypass simulated decline");
  await click(pay());
  assert(pay().disabled, "processing lock");
  await until(() => button("Retry payment"));
  assert(
    find("[role=alert]").textContent.includes("declined") &&
      find("nav strong").textContent === "2",
    "failed payment preserves bag",
  );
  await fill(upi(), "");
  assert(pay().disabled, "retry requires an ID");
  await fill(upi(), "reader@upi");
  let receipts = 0;
  const history = frame.contentWindow.history;
  const original = history.replaceState.bind(history);
  history.replaceState = (state, ...args) => {
    if (state?.usr?.id) receipts++;
    return original(state, ...args);
  };
  const target = pay();
  target.click();
  target.click();
  await until(() => find(".receipt"));
  assert(receipts === 1, "duplicate clicks produced exactly one receipt");
  assert(find(".receipt").textContent.includes("UPI · Google Pay") &&
    !JSON.stringify(history.state).includes("reader@upi"), "retry retains app and omits ID");
  const id = find(".receipt").innerText.match(/UV-[A-F0-9-]+/)[0];
  assert(
    find(".receipt").textContent.includes("₹647") &&
      find(".receipt li").textContent.includes("× 2"),
    "receipt amount and quantities",
  );
  await measure("Success");
  await refresh(".receipt");
  assert(find(".receipt").textContent.includes(id), "receipt refresh");
  await click(button("Continue shopping"));
  await until(() => find(".grid"));
  const saved = JSON.parse(localStorage.getItem(key)).state;
  assert(
    !saved.lines.length &&
      !saved.coupon &&
      find("nav strong").textContent === "0",
    "continue shopping clears state",
  );
  for (const method of ["Card", "Net banking", "Cash on delivery"]) {
    await click(find(".grid button"));
    await click(find("nav a:last-child"));
    await until(() => find(".row"));
    await click(button("Proceed to checkout"));
    await until(() => find(".paymentBar"));
    await click(button(method));
    if (method === "Card") {
      for (const [i, value] of [
        "4111111111111111",
        "1235",
        "123",
        "Meera Rao",
      ].entries())
        await fill(all(".fields input")[i], value);
    }
    if (method === "Net banking")
      await fill(find(".checkout select"), "Indian Bank");
    await click(pay());
    await until(() => find(".receipt"));
    const text = find(".receipt").textContent;
    assert(
      text.includes("₹348") &&
        text.includes(
          method === "Card"
            ? "Visa card"
            : method === "Net banking"
              ? "Indian Bank"
              : "Due on delivery",
        ),
      method + " receipt",
    );
    await click(button("Continue shopping"));
    await until(() => find(".grid"));
  }
  await open("success", ".empty");
  assert(!find(".receipt"), "old order not displayed on a new direct link");
  log.textContent += "DONE";
}
document.querySelector("#run").onclick = async (e) => {
  e.target.disabled = true;
  const old = localStorage.getItem(key);
  log.textContent = "";
  try {
    localStorage.removeItem(key);
    await run();
  } catch (error) {
    log.textContent += "FAIL " + error.stack;
  } finally {
    if (old === null) localStorage.removeItem(key);
    else localStorage.setItem(key, old);
    e.target.disabled = false;
  }
};
