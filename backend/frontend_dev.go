//go:build !embedfrontend

package main

import "io/fs"

func embeddedFrontendFS() (fs.FS, bool) {
	return nil, false
}
