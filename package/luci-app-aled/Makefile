include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-aled
PKG_VERSION:=1.0.0
PKG_RELEASE:=1

LUCI_TITLE:=LuCI support for ALED hardware LED patterns
LUCI_DESCRIPTION:=Configure hardware LED brightness and breathing patterns
LUCI_DEPENDS:=+luci-base +ALED +kmod-ledtrig-pattern
LUCI_PKGARCH:=all

define Package/luci-app-aled/conffiles
/etc/config/aled
endef

PKG_LICENSE:=Apache-2.0
LUCI_MAINTAINER:=xiaoyan

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature
