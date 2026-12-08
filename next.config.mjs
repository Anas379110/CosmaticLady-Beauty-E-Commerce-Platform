/** @type {import('next').NextConfig} */
// The build output lives in a non-hidden folder so zip-based hosts keep it.
export default { poweredByHeader: false, distDir: 'nextbuild' };
