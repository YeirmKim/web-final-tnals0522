# 페이지 이름-MUPIKC
- 한 줄 소개 : 음악을 좋아하는 사람들에게 자신이 좋아하는 영화와 비스한 음악을 추천하는 사이트
- 만든 사람 : tnals0522

## 쓰는 API
| API 이름 | 제공기관 | 대표 요청 주소(키 자리는 KEY) | 키 이름 | 발급처와 승인 시간 |
|---|---|---|---|---|
|iTunes Search API|Apple|https://itunes.apple.com/search?term=KEY&entity=song|키 불필요|별도 발급 불필요|
|TMDB API| The Movie Database (TMDB)|https://api.themoviedb.org/3/search/movie?api_key=KEY&query=영화제목&language=ko-KR|TMDB_API_KEY|발급 완료|

## 가져가는 법(받는 사람이 할 일)
1. 이 PR의 Files changed를 확인하고 리뷰 코멘트를 남긴 뒤 Merge합니다.
2. 내 config.js의 PAGES에 한 줄을 더합니다:<br>{ id: "만든사람아이디", name: "페이지 이름" },
3. 키는 이 폴더의 keys.js(만든 사람의 키)에 있어 따로 할 일이 없습니다.

## 출처
- (The Movie Database (TMDB), 비상업적 목적은 무료로 이용 가능, 영화 포스터 이미지: TMDB 이미지 서버)
- (Apple, 별도의 API 키 발급 없이 이용 가능하고 검색 요청은 공식 API 주소를 사용, Apple iTunes Search API의 artworkUrl100)(API 제공기관, 이용 조건, 이미지 출처)