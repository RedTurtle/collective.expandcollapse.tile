(function ($) {
  "use strict";
  var tileSelector = ".collapsible, .collapsible-desktop";
  var nextId = 0;

  function panelId() {
    if (!this.id) {
      var id;
      do {
        id = "tile-panel-" + ++nextId;
      } while (document.getElementById(id));
      this.id = id;
    }
    return this.id;
  }

  function tileParts(tile, selector) {
    return tile.find(selector).filter(function () {
      return $(this).closest(tileSelector).is(tile);
    });
  }

  function setExpanded(tile, expanded, animate) {
    tile.toggleClass("open", expanded);
    tileParts(tile, ".tile-collapse-button").attr("aria-expanded", String(expanded));
    var panels = tileParts(tile, ".tileBody, .tileContent").stop(true, true);
    if (!animate) {
      panels.toggle(expanded);
    } else if (expanded) {
      panels.slideDown();
    } else {
      panels.slideUp();
    }
  }

  $(document).on("click", ".tile-collapse-button", function () {
    var tile = $(this).closest(tileSelector);
    if (tile.hasClass("accordion")) {
      $(tileSelector).not(tile).each(function () {
        setExpanded($(this), false, true);
      });
    }
    setExpanded(tile, !tile.hasClass("open"), true);
  });

  function addButton(selector) {
    $(selector).find("h2.tileTitle").each(function () {
      var heading = $(this);
      if (heading.children("a, button").length) return;

      var tile = heading.closest(tileSelector);
      if (!tile.is(selector)) return;
      var panels = tileParts(tile, ".tileBody, .tileContent");
      if (!panels.length) return;

      var button = $("<button>", {
        type: "button",
        class: "tile-collapse-button",
        "aria-controls": panels.map(panelId).get().join(" "),
      });
      $("<span>", { class: "title-content", text: heading.text() }).appendTo(button);
      button.append(
        '<span class="title-icon" aria-hidden="true"><i class="fas fa-angle-down"></i><i class="fas fa-angle-up"></i></span>'
      );
      heading.empty().append(button);
      setExpanded(tile, tile.is(".open, .default-open"), false);
    });
  }

  function removeButton(selector) {
    $(selector).find("h2.tileTitle > .tile-collapse-button").each(function () {
      if ($(this).closest(tileSelector).is(selector)) {
        $(this).replaceWith(document.createTextNode($(this).text()));
      }
    });
  }

  function handleTileCollapse() {
    if ($(".tileWrapper > .collapsible-desktop").length) {
      addButton(".tileWrapper > .collapsible-desktop");
    }
    if ($(".tileWrapper > .collapsible").length) {
      if (window.innerWidth <= 991) {
        addButton(".tileWrapper > .collapsible");
      } else {
        removeButton(".tileWrapper > .collapsible");
      }
    }
  }

  $(window).on("resize orientationchange", function () {
    handleTileCollapse();
  });

  $(function () {
    handleTileCollapse();

    // browser has MutationObserver support
    if (window.MutationObserver) {
      // https://developer.mozilla.org/it/docs/Web/API/MutationObserver
      // Select the node that will be observed for mutations
      $(".pat-tiles-management").each(function () {
        // Options for the observer (which mutations to observe)
        var config = { attributes: false, childList: true, subtree: true };

        // Callback function to execute when mutations are observed
        var callback = function (mutationsList, observer) {
          mutationsList.forEach(function (mutation) {
            if (mutation.type == "childList") {
              handleTileCollapse();
            }
          });
        };

        // Create an observer instance linked to the callback function
        var observer = new MutationObserver(callback);

        // Start observing the target node for configured mutations
        observer.observe(this, config);
      });
    } else {
      // browser has no MutationObserver support
      $(".pat-tiles-management").on("rtTilesLoaded", function () {
        handleTileCollapse();
      });
    }
  });
})(jQuery);
