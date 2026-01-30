(function () {
  const style = document.createElement('style');
  style.id = 'no-scroll-bar-hide-style';
  style.textContent = [
    '* { scrollbar-width: none; -ms-overflow-style: none; }',
    '*::-webkit-scrollbar { display: none; }'
  ].join('\n');
  (document.head || document.documentElement).appendChild(style);
})();
