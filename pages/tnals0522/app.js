
/* 페이지: 플러스원(pages/내아이디/index.html)   만든 사람: tnals0522(GitHub 아이디)
   맡은 기능: 플러스원 페이지(쓰는 API: TMDB API, iTunes Search API, 키 이름: DATA_GO_KR_KEY)
   수업 밖 문법: 없음(있으면 그 줄 위에 // 출처: 주석)
   생성형 AI 사용 기록: 없음 / 있으면 내 사이트 README.md의 생성형 AI 사용 내역에 */

// app.js : 키가 필요한 API를 불러와 결과 칸에 넣기(4단계). 주석을 따라 여러분이 채웁니다

const TMDB_KEY = getKey("DATA_GO_KR_KEY");
const TMDB_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w342";

async function searchMovies() {
  const keyword = document.getElementById("movieInput").value.trim();
  const result = document.getElementById("movieResult");
  const message = document.getElementById("movieMessage");

  if (!keyword) {
    setState(message, "error", "영화 제목을 입력해 주세요.");
    return;
  }

  if (!TMDB_KEY) {
    setState(message, "error", "keys.js의 DATA_GO_KR_KEY를 확인해 주세요.");
    return;
  }

  result.replaceChildren();
  setState(message, "loading", "영화를 검색하고 있습니다.");

  try {
    const url = TMDB_URL +
      "/search/movie?api_key=" + encodeURIComponent(TMDB_KEY) +
      "&query=" + encodeURIComponent(keyword) +
      "&language=ko-KR&page=1&include_adult=false";

    const data = await fetchJSON(url);

    if (!data.results || data.results.length === 0) {
      setState(message, "empty", "검색 결과가 없습니다.");
      return;
    }

    setState(message, "done", data.results.length + "개의 영화를 찾았습니다.");

    data.results.forEach(movie => {
      const card = document.createElement("article");
      card.className = "movie-card";

      const poster = document.createElement("img");

      if (movie.poster_path) {
        poster.src = IMAGE_URL + movie.poster_path;
      }

      poster.alt = movie.title + " 포스터";

      const title = document.createElement("h3");
      title.textContent = movie.title;

      const date = document.createElement("p");
      date.textContent = "개봉일: " + (movie.release_date || "정보 없음");

      const button = document.createElement("button");
      button.textContent = "이 영화로 음악 추천";

      button.addEventListener("click", () => {
        selectMovie(movie);
      });

      card.append(poster, title, date, button);
      result.appendChild(card);
    });
  } catch (error) {
    setState(message, "error", "영화를 불러오지 못했습니다: " + error.message);
  }
}

function selectMovie(movie) {
  const area = document.getElementById("selectedMovie");
  area.replaceChildren();

  const content = document.createElement("div");
  content.className = "selected-content";

  if (movie.poster_path) {
    const poster = document.createElement("img");
    poster.src = IMAGE_URL + movie.poster_path;
    poster.alt = movie.title + " 포스터";
    content.appendChild(poster);
  }

  const info = document.createElement("div");

  const title = document.createElement("h3");
  title.textContent = movie.title;

  const overview = document.createElement("p");
  overview.textContent = movie.overview || "줄거리 정보가 없습니다.";

  info.append(title, overview);
  content.appendChild(info);
  area.appendChild(content);

  recommendMusic(movie);
}

function getMusicKeyword(movie) {
  const genres = movie.genre_ids || [];

  const genreKeywords = {
    28: "action movie soundtrack",
    12: "adventure movie soundtrack",
    16: "animation movie soundtrack",
    35: "comedy movie soundtrack",
    80: "crime movie soundtrack",
    18: "emotional piano music",
    14: "fantasy orchestral music",
    27: "horror movie soundtrack",
    9648: "mystery suspense music",
    10749: "romantic love songs",
    878: "science fiction music",
    53: "thriller suspense music",
    10752: "war movie soundtrack",
    37: "western movie soundtrack"
  };

  for (const genreId of genres) {
    if (genreKeywords[genreId]) {
      return genreKeywords[genreId];
    }
  }

  return "movie soundtrack";
}

let itunesCount = 0;

function searchItunes(keyword) {
  return new Promise((resolve, reject) => {
    itunesCount++;

    const callbackName = "itunesCallback" + itunesCount;
    const script = document.createElement("script");

    const params = new URLSearchParams({
      term: keyword,
      media: "music",
      entity: "song",
      limit: "10",
      callback: callbackName
    });

    script.src = "https://itunes.apple.com/search?" + params.toString();

    let finished = false;

    function cleanup() {
      delete window[callbackName];
      script.remove();
    }

    window[callbackName] = function(data) {
      if (finished) return;

      finished = true;
      cleanup();
      resolve(data.results || []);
    };

    script.onerror = function() {
      if (finished) return;

      finished = true;
      cleanup();
      reject(new Error("음악 검색에 실패했습니다."));
    };

    document.body.appendChild(script);

    setTimeout(() => {
      if (finished) return;

      finished = true;
      cleanup();
      reject(new Error("음악 검색 시간이 초과되었습니다."));
    }, 15000);
  });
}

async function recommendMusic(movie) {
  const result = document.getElementById("musicResult");
  const message = document.getElementById("musicMessage");

  result.replaceChildren();
  setState(message, "loading", "음악을 검색하고 있습니다.");

  try {
    const keywords = [
      movie.title + " soundtrack",
      getMusicKeyword(movie),
      "movie soundtrack"
    ];

    let songs = [];

    for (const keyword of keywords) {
      songs = await searchItunes(keyword);

      if (songs.length > 0) {
        break;
      }
    }

    if (songs.length === 0) {
      setState(message, "empty", "추천할 음악을 찾지 못했습니다.");
      return;
    }

    setState(message, "done", movie.title + "의 분위기에 어울리는 음악입니다.");

    songs.forEach(song => {
      const card = document.createElement("article");
      card.className = "music-card";

      const image = document.createElement("img");
      image.src = song.artworkUrl100 || "";
      image.alt = song.collectionName || "앨범 이미지";

      const title = document.createElement("h3");
      title.textContent = song.trackName || "제목 없음";

      const artist = document.createElement("p");
      artist.textContent = song.artistName || "가수 정보 없음";

      card.append(image, title, artist);

      if (song.previewUrl) {
        const audio = document.createElement("audio");
        audio.controls = true;
        audio.preload = "none";
        audio.src = song.previewUrl;
        card.appendChild(audio);

        const notice = document.createElement("p");
        notice.textContent = "Provided courtesy of iTunes";
        card.appendChild(notice);
      }

      if (song.trackViewUrl) {
        const link = document.createElement("a");
        link.href = song.trackViewUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "iTunes에서 보기";
        card.appendChild(link);
      }

      result.appendChild(card);
    });
  } catch (error) {
    setState(message, "error", "음악을 불러오지 못했습니다: " + error.message);
  }
}

document.getElementById("movieSearchBtn").addEventListener("click", searchMovies);

document.getElementById("movieInput").addEventListener("keydown", event => {
  if (event.key === "Enter") {
    searchMovies();
  }
});
