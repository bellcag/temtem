// url=https://www.figma.com/design/3su4ZawztoMfpioxXkgZP8/?node-id=199-12006
// source=src/components/SideNav.tsx
// component=SideNav
import figma from "figma";

const instance = figma.selectedInstance;

const collapsed = instance.getEnum("Expand", {
  Yes: false,
  No: true,
});

export default {
  example: figma.code`<SideNav ${collapsed ? "collapsed" : ""} />`,
  imports: ['import { SideNav } from "@/components/SideNav"'],
  id: "side-nav",
  metadata: { nestable: false },
};
