import { defineParams } from '@sveltejs/kit/params';

function matchLocale(param) {
  return param === "en" || param === "ja" || param === "zh";
}

export const params = defineParams({
  locale: (param) => (matchLocale(param) ? param : undefined)
});
