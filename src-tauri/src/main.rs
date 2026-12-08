// Nasconde la console su Windows in release.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    aoe4_matchup_lib::run()
}
