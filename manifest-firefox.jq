# This file contains patch for manifest.json to account
# for the differences between Chrome and Firefox

# Firefox uses sidebar_action instead of sidePanel permission
.permissions |= map(select(. != "sidePanel")) |
.sidebar_action = {
    default_panel: .side_panel.default_path,
    default_icon: .action.default_icon,
    default_title: .name
} |
del(.side_panel) |

# Firefox does not need the background script
del (.background) |

# Specify extension ID and data collection
.browser_specific_settings = {
    gecko: {
        id: "jpa@pxt-arcade-importer.mail.kapsi.fi",
        data_collection_permissions: {
            required: ["none"]
        }
    }
}
