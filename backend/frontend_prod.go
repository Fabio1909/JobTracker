//go:build embedfrontend

package main

import (
	"embed"
	"io/fs"
)

//go:embed all:webdist
var distFS embed.FS

func embeddedFrontendFS() (fs.FS, bool) {
	sub, err := fs.Sub(distFS, "webdist")
	if err != nil {
		return nil, false
	}
	return sub, true
}
