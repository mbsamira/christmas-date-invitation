#!/bin/zsh
set -eu
cd "${0:A:h}"
export LC_ALL=en_US.UTF-8
{
 print 'window.galleryFiles = ['
 for f in images/gallery/*(.N); do
 case ${f:e:l} in
 jpg|jpeg|png|webp) printf '  decodeURIComponent("%s"),\n' "$(printf %s "${f:t}" | od -An -tx1 -v | tr -d ' \n' | sed 's/../%&/g')" ;;
 esac
 done
 print '];'
} > gallery.js
echo "Gallery refreshed. Reload index.html."
