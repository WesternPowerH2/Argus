/**
 * auth.js — 수소·암모니아 브리핑 포털 인증 모듈
 * 허용 사번 목록 기반 단순 검증
 */

const AUTH = (() => {

  // ─────────────────────────────────────────────
  //  허용 사번 목록 — 관리자가 직접 수정
  // ─────────────────────────────────────────────
  const ALLOWED_IDS = [
    '14161422',
    '96112661',
    '95114458',
    '07160402',
    '07160771',
    '12162855',
    '14161252',
    '93151593',
    '17261053',
    '12261616',
    '20162163',
    '23161028',
    '98100407',

    // 사번 추가 시 여기에 한 줄씩 추가
  ];

  // 세션 유지 시간 (기본 8시간)
  const SESSION_DURATION = 8 * 60 * 60 * 1000;
  const SESSION_KEY      = 'argus_auth_id';
  const SESSION_TIME_KEY = 'argus_auth_time';

  // ─────────────────────────────────────────────
  //  공개 API
  // ─────────────────────────────────────────────

  function login(employeeId) {
    const id = employeeId.trim().toUpperCase();
    if (!id) return { success: false, message: '사번을 입력해주세요.' };

    if (ALLOWED_IDS.map(x => x.toUpperCase()).includes(id)) {
      sessionStorage.setItem(SESSION_KEY, id);
      sessionStorage.setItem(SESSION_TIME_KEY, Date.now().toString());
      return { success: true };
    }

    return { success: false, message: '등록되지 않은 사번입니다.\n관리자에게 문의하세요.' };
  }

  function isLoggedIn() {
    const id   = sessionStorage.getItem(SESSION_KEY);
    const time = sessionStorage.getItem(SESSION_TIME_KEY);
    if (!id || !time) return false;

    if (Date.now() - parseInt(time, 10) > SESSION_DURATION) {
      logout();
      return false;
    }
    return ALLOWED_IDS.map(x => x.toUpperCase()).includes(id);
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_TIME_KEY);
  }

  function requireAuth() {
    if (!isLoggedIn()) {
      // 상대경로로 이동 — file:// 로컬 실행과 GitHub Pages 배포 양쪽에서 모두 동작하도록
      // (절대경로 파싱 방식은 로컬 file:///C:/... 접근 시 드라이브 문자를 경로 세그먼트로
      //  오인해 존재하지 않는 C:/index.html 로 잘못 이동하는 문제가 있었음)
      const inBriefs = /\/briefs\//.test(window.location.pathname);
      window.location.replace((inBriefs ? '../' : '') + 'index.html');
    }
  }

  return { login, isLoggedIn, logout, requireAuth };

})();
