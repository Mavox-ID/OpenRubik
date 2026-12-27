"use strict";
  const LOGO_FULL = LOGO.replace("<svg ", '<svg width="100" height="100" ');
  const LOGO_ICON =
    LOGO.split("<text")[0].replace(/<svg[^>]*>/, '<svg width="100" height="100" viewBox="22 0 56 48">') + "</svg>";
