# 우리 반 모험가 길드

도트 판타지 RPG 형태의 학급 홈페이지입니다. 구글 시트에 저장하고 Google Apps Script로 배포합니다.

기본 메뉴: 마을, 알림장, 담벼락(사진·글·링크와 댓글), 퀘스트, 상점, 일정, 내 방 (나머지는 [설정·기록]에서 켭니다)

주요 기능: 캐릭터와 퀘스트, 쿠폰·꾸미기 상점, 학급 보스, 배움 도서관, 길드 은행과 물가, 목표 저축과 투자, 배지, 의견함, 자료실, 우리 반 현황과 디데이, 교실 도구(상상 주제·모둠 짜기·한 명 뽑기), 알림장, 일정과 시간표

| 파일 | 내용 |
|---|---|
| `설치안내.html` | 설치 순서와 코드 복사 단추, 운영 제안 |
| `체험판.html` | 설치 없이 열어 보는 가상 학급 |
| `배포용/` | Apps Script에 붙여 넣는 `Code.gs`, `Index.html` |
| `src/` | 원본 코드 (서버 `Code.gs`, 도트 그림 `sprites.js`, 화면 `app.js`, `style.css`) |
| `demo/` | 구글 서비스 흉내(`shim.js`)와 가상 자료(`seed.js`, `photos.js`), 설치 안내 원본 |

- 빌드: `python3 build.py`
- 서버 점검: `node test/server.test.js`
- 글꼴: Galmuri (SIL Open Font License 1.1), jsDelivr에서 불러옵니다.
