import fetch from "node-fetch";
import { JSDOM } from "jsdom";

const CHALLENGE_URL =
  "https://tns4lpgmziiypnxxzel5ss5nyu0nftol.lambda-url.us-east-1.on.aws/challenge";

(async () => {
  // Fetch the raw HTML
  const res = await fetch(CHALLENGE_URL);
  const html = await res.text();

  // Parse DOM
  const { window } = new JSDOM(html);
  const { document } = window;

  const chars = [];

  // Recursive function (DFS)
  function traverse(
    node,
    context = { section: false, article: false, div: false }
  ) {
    if (node.nodeType !== 1) return; // skip non-element nodes -- elementNode === 1

    const tag = node.tagName.toLowerCase();
    const attrs = node.attributes || {};

    // Copy context so nested recursion doesn’t mutate parent state
    const ctx = { ...context };

    // Update context flags based on current node
    if (tag === "section" && attrs["data-id"]?.value.startsWith("92")) {
      ctx.section = true;
    }
    if (tag === "article" && attrs["data-class"]?.value.endsWith("45")) {
      ctx.article = true;
    }
    if (tag === "div" && attrs["data-tag"]?.value.includes("78")) {
      ctx.div = true;
    }

    // If current node is <b class="ref"> with value and all context valid
    if (
      tag === "b" &&
      node.classList.contains("ref") &&
      node.hasAttribute("value") &&
      ctx.section &&
      ctx.article &&
      ctx.div
    ) {
      chars.push(node.getAttribute("value"));
    }

    // Recurse through all children
    for (const child of node.children) {
      traverse(child, ctx);
    }
  }

  // Start traversal from body
  traverse(document.body);

  // Join collected chars to form URL
  const result = chars.join("");
  console.log("URL:", result);

  // Answer
  const answer = await fetch(result);
  console.log("ANSWER:", await answer.text());
})();
