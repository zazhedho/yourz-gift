// User-supplied image URLs go into inline CSS: quote them and escape what could break out of the string.
export const cssUrl = (value) => `url("${String(value).replace(/["\\\n\r]/g, (char) => `\\${char.charCodeAt(0).toString(16)} `)}")`
