include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-minifan
PKG_VERSION:=1.0.0
PKG_RELEASE:=1

LUCI_TITLE:=LuCI support for ESP32-C2 Mini Fan
LUCI_DESCRIPTION:=Control and monitor an ESP32-C2 mini cooling fan
LUCI_DEPENDS:=+luci-base +rpcd +rpcd-mod-ucode
LUCI_PKGARCH:=all

PKG_LICENSE:=Apache-2.0
LUCI_MAINTAINER:=xiaoyan

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature