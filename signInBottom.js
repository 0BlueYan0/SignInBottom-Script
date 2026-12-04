// ==UserScript==
// @name         SignInBottom
// @namespace    https://github.com/0BlueYan0
// @version      1.7.0
// @description  在課程側欄加入「點名」捷徑，點擊直接開啟 QRcode 點名頁
// @author       0BlueYan0
// @match        https://ilearn.fcu.edu.tw/course/view.php?id=*
// @grant        none
// @inject-into  content
// @license      MIT
// @downloadURL  https://update.greasyfork.org/scripts/512116/SignInBottom.user.js
// @updateURL    https://update.greasyfork.org/scripts/512116/SignInBottom.meta.js
// ==/UserScript==

(function() {
    // ===== 1.7.0 變更 =====
    // 恢復「所有課程都顯示按鈕」：
    //   - 課程頁有官方 log_app=03D 連結（= 此帳號在該課有教師/TA 角色）
    //     → 直接複製官方 href，點擊 303 → QRcodeCourse.aspx 顯示輪換 QR。
    //   - 沒有官方連結（= 學生身分）
    //     → 仍顯示按鈕，用 courseid= 組網址；apps_sso 的角色檢查在伺服器端，
    //       學生點擊會被 303 回 iLearn 首頁（按鈕 title 有提示）。
    // ===== 1.6.0 歷史 =====
    // 連結改抄官方 DOM href、加權限 guard；1.7.0 應使用者要求放寬 guard。
    // ===== 1.5.0 歷史 =====
    // 連結改用 courseid=<Moodle課程id>（apps_sso 的 03D 已不收 course=<教務序號>）。

    'use strict';

    const courseId = new URL(window.location.href).searchParams.get('id');
    if (!courseId) {
        console.error('SignInBottom: 無法從網址取得課程 id');
        return;
    }

    // 官方連結存在 = iLearn 伺服器已確認此帳號在這門課有點名權限
    const officialLink = document.querySelector('a[href*="apps_sso.php"][href*="log_app=03D"]');
    const hasPermission = !!officialLink;
    const signInLink = hasPermission
        ? officialLink.href
        : "https://ilearn.fcu.edu.tw/apps/apps_sso.php?log_app=03D&courseid="
          + encodeURIComponent(courseId)
          + "&log_lang=tw&log_block=FCU%E8%AA%B2%E5%8B%99%E5%B7%A5%E5%85%B7"
          + "&sys_name=%E9%BB%9E%E5%90%8D";

    createBottom(signInLink, hasPermission);

    function createBottom(signInLink, hasPermission) {
        const ul = document.querySelector('#inst36323 > div > div > ul');
        if (!ul) {
            console.warn('SignInBottom: 找不到側欄區塊 #inst36323，版面可能已改版');
            return;
        }

        const li = document.createElement('li');
        li.setAttribute('class', 'r1');

        const c1 = document.createElement('div');
        c1.setAttribute('class', 'column c1');
        li.appendChild(c1);

        const a = document.createElement('a');
        a.target = '_blank';
        a.href = signInLink;
        if (!hasPermission) {
            a.title = '此課程目前無點名權限（教師/助理教師角色才會發 QRcode）；點擊會被導回 iLearn 首頁';
            a.style.opacity = '0.55';
        }
        c1.appendChild(a);

        const i = document.createElement('i');
        i.setAttribute('class', 'icon fa fa-map-marker fa-fw icon');
        i.setAttribute('aria-hidden', 'true');
        a.appendChild(i);
        a.innerHTML += '點名';

        const reference = document.querySelector('#inst36323 > div > div > ul > li:nth-child(6)');
        if (reference) {
            ul.insertBefore(li, reference);
        } else {
            ul.appendChild(li);
        }
    }
})();
