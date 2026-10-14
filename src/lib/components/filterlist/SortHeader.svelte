<script>
  import APP from "#lib/__generated/constants.json";
  import { onActivate } from "#lib/util/keyboard.js";

  let {
    lang,
    headerId,
    i18n,
    marginLeft = 0,
    sortBy,
    sortOrder,
    style,
    updateSortBy,
    width = 70
  } = $props();

  function updateSort(id) {
    updateSortBy(id);
  }
</script>

<div {style}
  style:width="{width}px"
  style:margin-left="{marginLeft}px"
  role="button"
  tabindex="0"
  onclick={() => updateSort(headerId)}
  onkeydown={onActivate(() => updateSort(headerId))}
>
  {APP.i18n[headerId][lang]}
  {sortBy === headerId ? ` ${sortOrder ? "▲" : "▼"}` : ""}
</div>
