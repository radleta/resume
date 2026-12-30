// The fallback and React mount are siblings. Never replace working resume
// links with an empty mount while fetching a remote manifest or its assets.
(() => {
  const viewer = document.getElementById('resume-viewer');
  const fallback = document.getElementById('resume-fallback');
  const message = document.getElementById('viewer-message');
  const retry = document.getElementById('retry');
  const controller = new AbortController();
  const slow = setTimeout(() => {
    message.textContent = 'Opening the interactive resume…';
  }, 650);
  const timeout = setTimeout(fail, 20000);
  retry.addEventListener('click', () => window.location.reload());

  function finish() {
    clearTimeout(slow);
    clearTimeout(timeout);
    legacy.disconnect();
  }
  function show() {
    // An appended module can finish after the timeout. Keep the retry and
    // download links available, even if the late view opened a modal.
    if (controller.signal.aborted) {
      for (const dialog of viewer.querySelectorAll('dialog[open]')) dialog.close();
      viewer.remove();
      return;
    }
    finish();
    viewer.hidden = false;
    fallback.hidden = true;
  }
  function fail() {
    if (controller.signal.aborted) return;
    controller.abort();
    finish();
    fallback.hidden = false;
    viewer.hidden = true;
    message.textContent =
      'The interactive viewer couldn’t load. The resume and PDF are still available.';
    retry.hidden = false;
  }

  // During a staged upgrade the previous bundle has no readiness event.
  const legacy = new MutationObserver(() => {
    if (viewer.querySelector('.fill-screen h2')) show();
    else if (viewer.querySelector('.fill-screen h1')) fail();
  });
  legacy.observe(viewer, { childList: true, subtree: true });
  viewer.addEventListener('viewer:ready', show);
  viewer.addEventListener('viewer:error', fail);

  async function load() {
    const manifestUrl = new URL(viewer.dataset.viteManifest, document.baseURI);
    const response = await fetch(manifestUrl, {
      signal: controller.signal,
      credentials: 'omit',
      cache: 'no-cache',
    });
    if (!response.ok) throw Error('Manifest unavailable');
    const entries = await response.json();
    const entry = Object.values(entries).find(
      (item) => item.isEntry && item.name === viewer.dataset.viteName,
    );
    if (!entry?.file || !entry.css?.length) throw Error('Incomplete viewer entry');
    const root = new URL('../', manifestUrl);
    function asset(path) {
      const url = new URL(path, root);
      if (url.origin !== root.origin) throw Error('Unexpected asset origin');
      return url.href;
    }
    await Promise.all(
      entry.css.map(
        (path) =>
          new Promise((resolve, reject) => {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = asset(path);
            link.onload = resolve;
            link.onerror = reject;
            document.head.append(link);
          }),
      ),
    );
    if (controller.signal.aborted) return;
    const script = document.createElement('script');
    script.type = 'module';
    script.src = asset(entry.file);
    script.onerror = fail;
    document.head.append(script);
  }
  load().catch(fail);
})();
