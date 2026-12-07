// Which champion the player is on, from Riot's Live Client Data API (only answers while in a game).
use serde::Deserialize;
use std::time::Duration;
use tauri::{AppHandle, Emitter};

const BASE: &str = "https://127.0.0.1:2999/liveclientdata";

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Player {
    raw_champion_name: String,
    #[serde(default)]
    riot_id: String,
    #[serde(default)]
    summoner_name: String,
}

/// "game_character_displayname_MonkeyKing" -> "MonkeyKing", the id the site uses.
pub fn champion_id(raw: &str) -> Option<&str> {
    raw.rsplit_once("displayname_").map(|(_, id)| id).filter(|id| !id.is_empty())
}

pub fn active_champion(active_name: &str, players: &[Player]) -> Option<String> {
    players
        .iter()
        .find(|p| p.riot_id == active_name || p.summoner_name == active_name)
        .and_then(|p| champion_id(&p.raw_champion_name))
        .map(String::from)
}

async fn current(client: &reqwest::Client) -> Option<String> {
    let name: String = client.get(format!("{BASE}/activeplayername")).send().await.ok()?.json().await.ok()?;
    let players: Vec<Player> = client.get(format!("{BASE}/playerlist")).send().await.ok()?.json().await.ok()?;
    active_champion(&name, &players)
}

/// Tells the page the current champion every few seconds; null outside a game.
/// ARAM_FAKE_CHAMPION=Alistar pretends to be in a game, for testing without one.
pub async fn watch(app: AppHandle) {
    // The game serves this on 127.0.0.1 only, with Riot's own certificate rather than a public one.
    let client = reqwest::Client::builder()
        .danger_accept_invalid_certs(true)
        .timeout(Duration::from_secs(2))
        .build()
        .expect("http client");
    let fake = std::env::var("ARAM_FAKE_CHAMPION").ok();
    loop {
        let champion = match &fake {
            Some(id) => Some(id.clone()),
            None => current(&client).await,
        };
        let _ = app.emit("champion", champion);
        tokio::time::sleep(Duration::from_secs(3)).await;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn player(raw: &str, riot_id: &str) -> Player {
        Player { raw_champion_name: raw.into(), riot_id: riot_id.into(), summoner_name: String::new() }
    }

    #[test]
    fn reads_the_champion_id() {
        assert_eq!(champion_id("game_character_displayname_MonkeyKing"), Some("MonkeyKing"));
        assert_eq!(champion_id("game_character_displayname_"), None);
        assert_eq!(champion_id("Alistar"), None);
    }

    #[test]
    fn finds_the_active_player() {
        let players = [
            player("game_character_displayname_Yasuo", "Other#VN2"),
            player("game_character_displayname_Alistar", "Me#VN2"),
        ];
        assert_eq!(active_champion("Me#VN2", &players).as_deref(), Some("Alistar"));
        assert_eq!(active_champion("Nobody#VN2", &players), None);
    }
}
