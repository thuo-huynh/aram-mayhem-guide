// How much of the overlay shows. Ctrl+Shift+A steps through these in order.
#[derive(Clone, Copy, Debug, PartialEq, Eq, serde::Serialize)]
#[serde(rename_all = "lowercase")]
pub enum View {
    Full,
    Compact,
    Hidden,
}

impl View {
    pub fn next(self) -> View {
        match self {
            View::Full => View::Compact,
            View::Compact => View::Hidden,
            View::Hidden => View::Full,
        }
    }

    /// The tray icon's click: hide what shows, or bring the full overlay back.
    pub fn toggle(self) -> View {
        if self == View::Hidden { View::Full } else { View::Hidden }
    }
}

#[cfg(test)]
mod tests {
    use super::View;

    #[test]
    fn steps_full_compact_hidden_and_back() {
        assert_eq!(View::Full.next(), View::Compact);
        assert_eq!(View::Compact.next(), View::Hidden);
        assert_eq!(View::Hidden.next(), View::Full);
    }

    #[test]
    fn toggles_between_hidden_and_full() {
        assert_eq!(View::Compact.toggle(), View::Hidden);
        assert_eq!(View::Hidden.toggle(), View::Full);
    }

    #[test]
    fn page_receives_lowercase_names() {
        assert_eq!(serde_json::to_string(&View::Compact).unwrap(), "\"compact\"");
    }
}
