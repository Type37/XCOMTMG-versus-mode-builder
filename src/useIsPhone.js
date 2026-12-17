// Astryx's own compact screen: narrower than its `md` breakpoint (768px) or
// shorter than 500px (DEFAULT_COMPACT_DEFINITION). Below it the builder drills
// down from roster to unit, as the settings-sidebar template does.
import { useMediaQuery } from "@astryxdesign/core/hooks";
import { DEFAULT_COMPACT_DEFINITION } from "@astryxdesign/core/theme";
export const useIsPhone = () => useMediaQuery(DEFAULT_COMPACT_DEFINITION.query);
