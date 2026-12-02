// Execute logged in on any leetcode.com site
{
  const response = await fetch("https://leetcode.com/points/api/", {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json, text/javascript, */*; q=0.01",
      "X-Requested-With": "XMLHttpRequest"
    }
  });

  if (!response.ok) {
    throw new Error(`Could not fetch points history (HTTP ${response.status}).`);
  }

  const breakdown = await response.json();

  if (!Array.isArray(breakdown.scores)) {
    throw new Error("Expected a scores array. Check that you're signed in to LeetCode.");
  }

  const categoryRules = [
    ["Surveys", ["survey"]],
    ["Contest Easter eggs", ["collected"]],
    ["Monthly challenge milestones", ["the entire", "challenges for the"]],
    ["Check-ins and streaks", ["check-in"]],
    ["Daily challenges", ["daily challenge"]],
    ["Weekly and premium challenges", ["weekly challenge", "premium challenge"]],
    ["Test cases", ["zendesk", "test case"]],
    ["Contest participation", ["contest"]],
    ["Quests", ["quest"]],
    ["Account setup", ["avatar", "social account", "confirmed your"]],
    ["Questions", ["question"]]
  ];

  function categoryFor(description) {
    const text = description.trim().toLowerCase();

    const match = categoryRules.find(([, keywords]) =>
      keywords.some(keyword => text.includes(keyword))
    );
    return match?.[0] ?? "Other";
  }

  function addToBreakdown(groups, key, item) {
    const group = groups[key] ??= { amount: 0, totalScore: 0, items: [] };
    group.amount += 1;
    group.totalScore += item.score;
    group.items.push(item);
  }

  function markdownTable(label, entries) {
    const escapeCell = value => String(value)
      .replaceAll("\\", "\\\\")
      .replaceAll("|", "\\|")
      .replace(/[\r\n]+/g, " ");

    const rows = entries.map(([key, { amount, totalScore }]) =>
      `|${escapeCell(key)}|${amount}|${totalScore}|`
    );

    return [
      `|${escapeCell(label)}|Entries|LeetCoins|`,
      "|---|---:|---:|",
      ...rows
    ].join("\n");
  }

  const byDescription = Object.create(null);
  const byCategory = Object.create(null);
  const byMonth = Object.create(null);

  for (const item of breakdown.scores) {
    const month = new Date(item.date).toISOString().slice(0, 7);
    addToBreakdown(byDescription, item.description, item);
    addToBreakdown(byCategory, categoryFor(item.description), item);
    addToBreakdown(byMonth, month, item);
  }

  console.log("byDescription", byDescription);
  console.log("byCategory", byCategory);
  console.log("byMonth", byMonth);

  const mostCoinsFirst = ([, a], [, b]) => b.totalScore - a.totalScore;
  const oldestMonthFirst = ([a], [b]) => a.localeCompare(b);

  console.log(markdownTable("Description", Object.entries(byDescription).sort(mostCoinsFirst)));
  console.log(markdownTable("Category", Object.entries(byCategory).sort(mostCoinsFirst)));
  console.log(markdownTable("Month (UTC)", Object.entries(byMonth).sort(oldestMonthFirst)));
}
