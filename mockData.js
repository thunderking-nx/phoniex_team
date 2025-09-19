let liveSources = [
  { title: "Example Paper — Smith et al., 2024", ref: "paper.pdf p.3" },
  { title: "Mock News Article — Sep 2025", ref: "https://mock.news/article-123" }
];

function getLiveSources() {
  return liveSources;
}

function addLiveSource(title, ref) {
  liveSources.unshift({ title, ref });
}

module.exports = { getLiveSources, addLiveSource };
