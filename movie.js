(function () {
  const params = new URLSearchParams(location.search);
  const requestedTitle = params.get("title") || "";

  const catalogGroups = Object.values(
    window.WLW_CATALOG || {}
  );

  const catalogMovies = catalogGroups.flatMap(
    group =>
      group.movies.map(movie => ({
        ...movie,
        catalogGroup: group.title,
        catalogType: group.type
      }))
  );

  const movie = catalogMovies.find(
    item => item.title === requestedTitle
  );

  const metadata = movie
    ? window.getWLWMetadata(movie.title)
    : {};

  const details = movie
    ? (window.WLW_TMDB_DETAILS || {})[
        movie.title
      ] ||
      (
        metadata.tmdbId
          ? (
              window.WLW_TMDB_DETAILS_BY_ID ||
              {}
            )[String(metadata.tmdbId)]
          : null
      )
    : null;

  const translations =
    window.WLW_SYNOPSIS_TRANSLATIONS || {};

  const loading =
    document.querySelector(
      "#detail-loading"
    );

  const article =
    document.querySelector(
      "#detail-article"
    );

  const error =
    document.querySelector(
      "#detail-error"
    );

  const errorMessage =
    document.querySelector(
      "#detail-error-message"
    );

  function showError(message) {
    loading.hidden = true;
    article.hidden = true;
    errorMessage.textContent = message;
    error.hidden = false;
  }

  if (!movie) {
    showError(
      "没有找到这部电影。请从电影列表重新进入详情页。"
    );
    return;
  }

  if (!details) {
    showError(
      "TMDB 资料尚未生成。请先运行仓库中的 Update TMDB detail data 工作流程。"
    );
    return;
  }


  
  const poster =
    document.querySelector(
      "#detail-poster"
    );

  const detailTitle =
    document.querySelector(
      "#detail-title"
    );

  const detailMeta =
    document.querySelector(
      "#detail-meta"
    );

  const movieInformation =
    document.querySelector(
      ".movie-information"
    );

  function placeMovieTitle() {
  const desktop = window.matchMedia("(min-width: 48rem)").matches;

  if (desktop) {
    movieInformation.insertBefore(detailTitle, detailMeta);
  } else {
    poster.insertAdjacentElement("afterend", detailTitle);
  }
}

  detailTitle.textContent =
    movie.title;

  placeMovieTitle();

  window.addEventListener(
    "resize",
    placeMovieTitle
  );

  poster.src =
    window.getWLWPoster(movie);

  poster.alt =
    `${movie.title} 电影海报`;

  poster.addEventListener(
    "error",
    () => {
      poster.src =
        window.getWLWPlaceholderPoster?.(
          movie.title
        ) || poster.src;
    },
    { once: true }
  );

  document.title =
    `${movie.title} · WLW Film Archive`;

  const detailBack =
    document.querySelector(
      ".detail-back"
    );

  const backLetter =
    movie.title
      .replace(/^the\s+/i, "")
      .trim()
      .charAt(0)
      .toUpperCase() || "A";

  let referrer = null;

  try {
    referrer =
      document.referrer
        ? new URL(document.referrer)
        : null;
  } catch {
    referrer = null;
  }

  const sameSiteReferrer =
    referrer &&
    referrer.origin === location.origin;

  const cameFromAlphabet =
    sameSiteReferrer &&
    referrer.pathname.endsWith(
      "/alphabet.html"
    );

  if (cameFromAlphabet) {
    detailBack.href =
      backLetter === "A"
        ? "./alphabet.html"
        : `./alphabet.html?letter=${encodeURIComponent(backLetter)}`;

    detailBack.textContent =
      `← ${backLetter}`;

    detailBack.setAttribute(
      "aria-label",
      `返回 ${backLetter} 字母电影列表`
    );
  } else if (sameSiteReferrer) {
    detailBack.href =
      referrer.href;

    detailBack.textContent =
      "←";

    detailBack.setAttribute(
      "aria-label",
      "返回上一页"
    );

    detailBack.addEventListener(
      "click",
      event => {
        event.preventDefault();
        history.back();
      }
    );
  } else {
    detailBack.href =
      "./index.html";

    detailBack.textContent =
      "←";

    detailBack.setAttribute(
      "aria-label",
      "返回首页"
    );
  }

  const year =
    details.year ||
    metadata.year ||
    movie.year;

  const genres =
    (details.genres || [])
      .map(item =>
        typeof item === "string"
          ? item
          : item.name
      )
      .filter(Boolean);

  const runtime =
    Number(details.runtime) > 0
      ? `${Math.floor(details.runtime / 60)}h ${details.runtime % 60}m`
      : "";

  document.querySelector(
    "#detail-meta"
  ).textContent =
    [year, runtime, ...genres]
      .filter(Boolean)
      .join(" • ");

  const synopsis =
    document.querySelector(
      "#synopsis"
    );

  const english =
    document.createElement("p");

  english.className =
    "synopsis-en";

  english.lang = "en";

  english.textContent =
    details.overview ||
    "No English synopsis is currently available from TMDB.";

  synopsis.appendChild(
    english
  );

  const translation =
    translations[
      String(details.tmdbId)
    ] ||
    translations[movie.title];

  if (
    details.originalLanguage === "en" &&
    translation
  ) {
    const chinese =
      document.createElement("p");

    chinese.className =
      "synopsis-zh";

    chinese.lang = "zh-CN";

    chinese.textContent =
      translation;

    synopsis.appendChild(
      chinese
    );
  }

  /*
   * Resources
   *
   * 所有电影都会显示资源栏。
   * 百度网盘提取码统一由
   * movie-resources.js 中的
   * defaultCode 控制。
   */

  const resourceSection =
    document.querySelector(
      "#resource-information"
    );

  const resourceList =
    document.querySelector(
      "#resource-list"
    );

  const resourceData =
    window.WLW_MOVIE_RESOURCES || {};

  const baiduUrl =
    resourceData.baidu?.[
      movie.title
    ] || "";

  const defaultCode =
    resourceData.defaultCode ||
    "yuri";

  resourceSection.hidden = false;

  const resourceItem =
    document.createElement("div");

  resourceItem.className =
    "resource-item";

  const resourceInfo =
    document.createElement("div");

  resourceInfo.className =
    "resource-info";

  const provider =
    document.createElement("span");

  provider.className =
    "resource-provider";

  provider.textContent =
    "百度网盘";

  resourceInfo.appendChild(
    provider
  );

  const code =
    document.createElement("span");

  code.className =
    "resource-code";

  code.textContent =
    `提取码：${defaultCode}`;

  resourceInfo.appendChild(
    code
  );

  resourceItem.appendChild(
    resourceInfo
  );

  if (baiduUrl) {
    const resourceLink =
      document.createElement("a");

    resourceLink.className =
      "resource-link";

    resourceLink.href =
      baiduUrl;

    resourceLink.target =
      "_blank";

    resourceLink.rel =
      "noopener noreferrer";

    resourceLink.textContent =
      "获取资源";

    resourceItem.appendChild(
      resourceLink
    );
  } else {
    const unavailable =
      document.createElement("span");

    unavailable.className =
      "resource-link resource-link-unavailable";

    unavailable.textContent =
      "暂未添加";

    resourceItem.appendChild(
      unavailable
    );
  }

  resourceList.appendChild(
    resourceItem
  );

  /*
   * Cast
   */

  const castList =
    document.querySelector(
      "#cast-list"
    );

  const castOverride =
    (
      window.WLW_CAST_OVERRIDES ||
      {}
    )[movie.title] || {};

  const excludedIds =
    new Set(
      (castOverride.exclude || [])
        .map(String)
    );

  const femaleCast = [
    ...(details.femaleCast || []),
    ...(castOverride.include || [])
  ]
    .filter(
      person =>
        !excludedIds.has(
          String(person.id)
        )
    )
    .filter(
      (person, index, items) =>
        items.findIndex(
          item =>
            String(item.id) ===
            String(person.id)
        ) === index
    )
    .sort(
      (a, b) =>
        (a.order ?? 9999) -
        (b.order ?? 9999)
    );

  if (femaleCast.length) {
    femaleCast.forEach(person => {
      const member =
        document.createElement("a");

      member.className =
        "cast-member";

      member.href =
        `./person.html?id=${encodeURIComponent(person.id)}&role=cast`;

      member.setAttribute(
        "aria-label",
        `查看 ${person.name} 在本 Archive 中出演的电影`
      );

      member.style.color =
        "inherit";

      member.style.textDecoration =
        "none";

      if (person.profilePath) {
        const photo =
          document.createElement("img");

        photo.className =
          "cast-photo";

        photo.src =
          `https://image.tmdb.org/t/p/w342${person.profilePath}`;

        photo.alt =
          person.name;

        photo.loading =
          "lazy";

        photo.addEventListener(
          "error",
          () => photo.remove(),
          { once: true }
        );

        member.appendChild(
          photo
        );
      } else {
        const placeholder =
          document.createElement("div");

        placeholder.className =
          "cast-photo cast-photo-placeholder";

        placeholder.setAttribute(
          "aria-hidden",
          "true"
        );

        member.appendChild(
          placeholder
        );
      }

      const name =
        document.createElement("span");

      name.className =
        "cast-name";

      name.textContent =
        person.name;

      member.appendChild(
        name
      );

      const role =
        document.createElement("span");

      role.className =
        "cast-role";

      role.textContent =
        person.character || "—";

      member.appendChild(
        role
      );

      castList.appendChild(
        member
      );
    });
  }

  /*
   * Crew
   */

  const crewList =
    document.querySelector(
      "#crew-list"
    );

  const crew =
    details.crew || [];

  crew.forEach(person => {
    const jobs =
      Array.isArray(person.jobs)
        ? person.jobs
        : [person.job].filter(Boolean);

    const personRole =
      jobs.includes("Director")
        ? "director"
        : "writer";

    const member =
      document.createElement("a");

    member.className =
      "crew-member";

    member.href =
      `./person.html?id=${encodeURIComponent(person.id)}&role=${personRole}`;

    member.setAttribute(
      "aria-label",
      personRole === "director"
        ? `查看 ${person.name} 在本 Archive 中执导的电影`
        : `查看 ${person.name} 在本 Archive 中编写的电影`
    );

    member.style.color =
      "inherit";

    member.style.textDecoration =
      "none";

    if (person.profilePath) {
      const photo =
        document.createElement("img");

      photo.className =
        "crew-photo";

      photo.src =
        `https://image.tmdb.org/t/p/w342${person.profilePath}`;

      photo.alt =
        person.name;

      photo.loading =
        "lazy";

      photo.addEventListener(
        "error",
        () => photo.remove(),
        { once: true }
      );

      member.appendChild(
        photo
      );
    } else {
      const placeholder =
        document.createElement("div");

      placeholder.className =
        "crew-photo crew-photo-placeholder";

      placeholder.setAttribute(
        "aria-hidden",
        "true"
      );

      member.appendChild(
        placeholder
      );
    }

    const name =
      document.createElement("span");

    name.className =
      "crew-name";

    name.textContent =
      person.name;

    member.appendChild(
      name
    );

    const role =
      document.createElement("span");

    role.className =
      "crew-role";

    const isDirector =
      jobs.includes("Director");

    const isWriter =
      jobs.some(job =>
        [
          "Screenplay",
          "Writer",
          "Story",
          "Teleplay",
          "Adaptation"
        ].includes(job)
      );

    role.textContent =
      isDirector && isWriter
        ? "Director · Writer"
        : isDirector
          ? "Director"
          : "Writer";

    member.appendChild(
      role
    );

    crewList.appendChild(
      member
    );
  });

  /*
   * Append Cast members after the existing Crew.
   * Keep people already listed in Crew from appearing twice.
   */
  const crewIds = new Set(
    crew.map(person => String(person.id))
  );

  femaleCast
    .filter(person => !crewIds.has(String(person.id)))
    .forEach(person => {
      const member = document.createElement("a");
      member.className = "crew-member";
      member.href =
        `./person.html?id=${encodeURIComponent(person.id)}&role=cast`;
      member.setAttribute(
        "aria-label",
        `查看 ${person.name} 在本 Archive 中出演的电影`
      );
      member.style.color = "inherit";
      member.style.textDecoration = "none";

      if (person.profilePath) {
        const photo = document.createElement("img");
        photo.className = "crew-photo";
        photo.src = `https://image.tmdb.org/t/p/w342${person.profilePath}`;
        photo.alt = person.name;
        photo.loading = "lazy";
        photo.addEventListener("error", () => photo.remove(), { once: true });
        member.appendChild(photo);
      } else {
        const placeholder = document.createElement("div");
        placeholder.className = "crew-photo crew-photo-placeholder";
        placeholder.setAttribute("aria-hidden", "true");
        member.appendChild(placeholder);
      }

      const name = document.createElement("span");
      name.className = "crew-name";
      name.textContent = person.name;
      member.appendChild(name);

      const role = document.createElement("span");
      role.className = "crew-role";
      role.textContent = person.character || "Cast";
      member.appendChild(role);

      crewList.appendChild(member);
    });

  loading.hidden = true;
  article.hidden = false;
})();

