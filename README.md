# DataCheck — 무료 CSV 비교 도구

엑셀에서 저장한 두 CSV 파일을 행 순서와 무관하게 비교하고 누락·추가·중복·변경된 값을 찾습니다. 파일을 서버에 업로드하지 않고 브라우저에서 처리합니다.

**[무료 도구 열기](https://leafy-gelato-1d6248.netlify.app/?utm_source=github&utm_medium=readme)**

## 쇼핑몰 정산 검증 예제

기준 CSV (예상 정산)

```csv
정산ID,금액
S001,10000
S002,20000
S003,30000
```

비교 CSV (실제 정산)

```csv
정산ID,금액
S002,19000
S001,10000
S004,5000
```

1. 두 내용을 각각 붙여넣고 열을 확인합니다.
2. 정산ID를 키로, 금액을 비교 열로 지정합니다.
3. 비교 실행: S002 금액 변경, S003 누락, S004 추가를 확인합니다.
4. 동일한 정산 단위, 수수료·환불·통화 기준인지 원본 명세서에서 확인합니다.

합성 예제입니다. 정산 계산이나 회계 판단을 대신하지 않으며 금액은 문자열 기준으로 비교합니다.

[CSV 비교 사용법](https://leafy-gelato-1d6248.netlify.app/csv-compare-guide?utm_source=github&utm_medium=readme)

[쇼핑몰 정산 누락·금액 차이 확인 가이드](https://datacheck-7hj6.onrender.com/settlement-check-guide.html)

[사용 후기·개선 요청 (공개 게시판, 민감정보 금지)](https://github.com/Dhencn/ai_study/issues/1)

## 개발 및 검증

개인 사업 실험용 공개 소스입니다. Render는 별도 검증 환경이며 정식 서비스와 구분합니다. 실제 고객 파일이나 비밀정보를 커밋하지 않습니다.

```sh
node tests/core.test.cjs
node --check public/app.js
```
