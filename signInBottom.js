// ==UserScript==
// @name         SignInBottom
// @namespace    https://github.com/0BlueYan0
// @version      1.6.0
// @description  在課程側欄加入「點名」捷徑，點擊直接開啟 QRcode 點名頁（僅在有點名權限的課程顯示）
// @author       0BlueYan0
// @match        https://ilearn.fcu.edu.tw/course/view.php?id=*
// @grant        none
// @inject-into  content
// @license      MIT
// @downloadURL  https://update.greasyfork.org/scripts/512116/SignInBottom.user.js
// @updateURL    https://update.greasyfork.org/scripts/512116/SignInBottom.meta.js
// ==/UserScript==

(function() {
    // ===== 1.6.0 變更 =====
    // 1. 點名連結改為直接複製課程側欄區塊裡的官方 log_app=03D 連結：
    //    https://ilearn.fcu.edu.tw/apps/apps_sso.php?log_app=03D&courseid=<id>&...
    //    伺服器會 303 → signin.fcu.edu.tw/ClockIn/QRcodeCourse.aspx?msg=<token>
    //    → 該頁每 7 秒輪換顯示 QRcode（上課時段）。
    // 2. 加上顯示條件：只有課程頁本身已有官方點名連結（= 你在該課有
    //    教師/助理教師角色）才插入捷徑；學生課程不再出現會被丟回首頁的死連結。
    // 3. 連結直接取自 DOM，不再需要快取（移除 GM_getValue/GM_setValue 邏輯）。

    'use strict';

    // 官方點名連結存在 = iLearn 伺服器端已確認此帳號在這門課有點名權限
    const officialLink = document.querySelector('a[href*="apps_sso.php"][href*="log_app=03D"]');
    if (!officialLink) {
        return; // 學生課程：不插入（避免點了被 303 回 iLearn 首頁的死連結）
    }

    createBottom(officialLink.href);

    function createBottom(signInLink) {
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
