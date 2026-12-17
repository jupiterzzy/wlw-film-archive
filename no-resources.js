const params = new URLSearchParams(location.search);

const requestedPage = Math.max(
  1,
  Number.parseInt(params.get("page") || "1", 10) || 1
);

const desktopLayout = matchMedia(
  "(min-width: 1024px) and (hover: hover) and (pointer: fine)"
);

const pageSize = desktopLayout.matches ? 36 : 20;

desktopLayout.addEventListener?.(
  "change",
  () => location.reload()
);

// 每次打开页面时都直接读取最新目录和百度网盘链接数据。
// 同一部电影可能同时出现在地区目录和国家目录中，因此按标题去重。
const allMovies = [
  ...new Map(
    Object.values(window.WLW_CATALOG || {})
      .flatMap(group =>
        (group.movies || []).map(movie => [
          movie.title,
          movie
        ])
      )
  ).values()
];

const baiduResources =
  window.WLW_MOVIE_RESOURCES?.baidu || {};

const movies = allMovies
  .filter(movie =>
    !String(baiduResources[movie.title] || "").trim()
  )
  .sort((a, b) =>
    a.title.localeCompare(
      b.title,
      "en",
      { sensitivity: "base" }
    )
  );

const totalPages = Math.max(
  1,
  Math.ceil(movies.length / pageSize)
);

const page = Math.min(
  requestedPage,
  totalPages
);

const grid = document.querySelector("#listing-grid");
const template = document.querySelector("#listing-card-template");
const count = document.querySelector("#missing-count");
const emptyMessage = document.querySelector("#empty-message");

count.textContent = `${movies.length} 部电影`;

if (!movies.length) {
  emptyMessage.hidden = false;
  grid.hidden = true;
} else {
  movies
    .slice(
      (page - 1) * pageSize,
      page * pageSize
    )
    .forEach(movie => {
      const node = template.content.cloneNode(true);

      node.querySelector("h3 a").textContent =
        movie.title;

      node.querySelector(".movie-meta").textContent = [
        movie.year,
        ...window.getWLWGenres(movie.title).slice(0, 2)
      ].filter(Boolean).join(" • ");

      window.applyWLWPoster(node, movie);
      grid.appendChild(node);
    });
}

window.makePagination(
  document.querySelector("#listing-pagination"),
  totalPages,
  page,
  value => `./no-resources.html?page=${value}`
);
