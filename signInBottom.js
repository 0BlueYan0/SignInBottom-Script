// ==UserScript==
// @name         SignInBottom
// @namespace    https://github.com/0BlueYan0
// @version      1.5.0
// @description  Generate a bottom link.
// @author       0BlueYan0
// @match        https://ilearn.fcu.edu.tw/course/view.php?id=*
// @grant        GM_getValue
// @grant        GM_setValue
// @inject-into  content
// @license      MIT
// @downloadURL  https://update.greasyfork.org/scripts/512116/SignInBottom.user.js
// @updateURL    https://update.greasyfork.org/scripts/512116/SignInBottom.meta.js
// ==/UserScript==

(function() {
    const userAgent = navigator.userAgent;
    const currentUrl = window.location.href;
    let safari = false;

    // 快取 key 加上版本前綴，讓舊版產生的 course= 壞連結自動失效
    const cacheKey = 'signInBottom:v2:' + currentUrl;

    if (userAgent.indexOf('Safari') > -1 && userAgent.indexOf('Chrome') === -1) {
        console.log('使用的是 Safari 瀏覽器');
        safari = true;
        const Link = localStorage.getItem(cacheKey);
        if (Link !== null) {
            createBottom(Link);
            console.log("get success");
            return;
        }
    } else {
        const Link = GM_getValue(cacheKey, false);
        if (Link !== false) {
            createBottom(Link);
            console.log("get success");
            return;
        }
    }

    // 點名只認 Moodle 課程 id，直接從課程網址取得：
    // https://ilearn.fcu.edu.tw/course/view.php?id=131856 -> 131856
    const courseId = new URL(currentUrl).searchParams.get('id');
    if (!courseId) {
        console.error('SignInBottom: 無法從網址取得課程 id');
        return;
    }

    const signInLink = "https://ilearn.fcu.edu.tw/apps/apps_sso.php?log_app=03D&courseid=" + encodeURIComponent(courseId) + "&log_lang=tw&log_block=FCU%E8%AA%B2%E5%8B%99%E5%B7%A5%E5%85%B7&sys_name=%E9%BB%9E%E5%90%8D";

    createBottom(signInLink);
    if (safari === false) {
        GM_setValue(cacheKey, signInLink);
    } else {
        localStorage.setItem(cacheKey, signInLink);
    }
    console.log("set success");

    function createBottom(signInLink) {
        const ul = document.querySelector('#inst36323 > div > div > ul');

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

        ul.insertBefore(li, reference);
    }
})();
