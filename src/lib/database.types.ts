export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  cfb: {
    Tables: {
      backtest_predictions: {
        Row: {
          actual_margin: number | null
          away_points: number | null
          away_team: string
          classification: string
          closing_spread: number | null
          game_id: number
          home_points: number | null
          home_team: string
          margin: number | null
          model_margin: number | null
          model_version: string
          neutral_site: boolean | null
          season: number
          season_type: string | null
          week: number
          week_index: number | null
        }
        Insert: {
          actual_margin?: number | null
          away_points?: number | null
          away_team: string
          classification: string
          closing_spread?: number | null
          game_id: number
          home_points?: number | null
          home_team: string
          margin?: number | null
          model_margin?: number | null
          model_version: string
          neutral_site?: boolean | null
          season: number
          season_type?: string | null
          week: number
          week_index?: number | null
        }
        Update: {
          actual_margin?: number | null
          away_points?: number | null
          away_team?: string
          classification?: string
          closing_spread?: number | null
          game_id?: number
          home_points?: number | null
          home_team?: string
          margin?: number | null
          model_margin?: number | null
          model_version?: string
          neutral_site?: boolean | null
          season?: number
          season_type?: string | null
          week?: number
          week_index?: number | null
        }
        Relationships: []
      }
      closing_lines: {
        Row: {
          away_moneyline: number | null
          fetched_at: string
          game_id: number
          home_moneyline: number | null
          home_spread: number | null
          n_spread_offers: number | null
          n_total_offers: number | null
          observed_at: string | null
          over_price: number | null
          price_book: string | null
          season: number
          source: string
          spread_away_price: number | null
          spread_home_price: number | null
          start_date: string
          total: number | null
          under_price: number | null
        }
        Insert: {
          away_moneyline?: number | null
          fetched_at: string
          game_id: number
          home_moneyline?: number | null
          home_spread?: number | null
          n_spread_offers?: number | null
          n_total_offers?: number | null
          observed_at?: string | null
          over_price?: number | null
          price_book?: string | null
          season: number
          source: string
          spread_away_price?: number | null
          spread_home_price?: number | null
          start_date: string
          total?: number | null
          under_price?: number | null
        }
        Update: {
          away_moneyline?: number | null
          fetched_at?: string
          game_id?: number
          home_moneyline?: number | null
          home_spread?: number | null
          n_spread_offers?: number | null
          n_total_offers?: number | null
          observed_at?: string | null
          over_price?: number | null
          price_book?: string | null
          season?: number
          source?: string
          spread_away_price?: number | null
          spread_home_price?: number | null
          start_date?: string
          total?: number | null
          under_price?: number | null
        }
        Relationships: []
      }
      draft_publications: {
        Row: {
          board: Json
          catalog: Json
          draft_year: number
          history: Json
          meta: Json
          players: Json
          roster: Json
          schema_version: number
          updated_at: string
        }
        Insert: {
          board: Json
          catalog: Json
          draft_year: number
          history: Json
          meta: Json
          players: Json
          roster: Json
          schema_version: number
          updated_at?: string
        }
        Update: {
          board?: Json
          catalog?: Json
          draft_year?: number
          history?: Json
          meta?: Json
          players?: Json
          roster?: Json
          schema_version?: number
          updated_at?: string
        }
        Relationships: []
      }
      game_projections: {
        Row: {
          as_of: string
          away_classification: string | null
          away_missing_input_count: number | null
          away_qb_out: boolean | null
          away_team: string
          away_team_id: number | null
          conference_game: boolean | null
          degrees_of_freedom: number | null
          distribution: string | null
          expected_away_points: number | null
          expected_home_points: number | null
          game_id: number
          home_classification: string | null
          home_field_points: number | null
          home_margin: number | null
          home_missing_input_count: number | null
          home_qb_out: boolean | null
          home_spread: number | null
          home_team: string
          home_team_id: number | null
          margin_sd: number | null
          margin_total_correlation: number | null
          market_history_home_margin: number | null
          market_history_total: number | null
          market_history_total_weight: number | null
          market_history_weight: number | null
          market_home_spread: number | null
          market_informed_away_points: number | null
          market_informed_home_margin: number | null
          market_informed_home_points: number | null
          market_informed_home_spread: number | null
          market_informed_total: number | null
          market_total_weight: number | null
          market_weight: number | null
          model_total: number | null
          model_version: string
          neutral_site: boolean | null
          published_at: string | null
          pure_home_margin: number | null
          pure_home_spread: number | null
          qb_availability_points: number | null
          season: number
          start_date: string | null
          total_sd: number | null
          week: number
        }
        Insert: {
          as_of: string
          away_classification?: string | null
          away_missing_input_count?: number | null
          away_qb_out?: boolean | null
          away_team: string
          away_team_id?: number | null
          conference_game?: boolean | null
          degrees_of_freedom?: number | null
          distribution?: string | null
          expected_away_points?: number | null
          expected_home_points?: number | null
          game_id: number
          home_classification?: string | null
          home_field_points?: number | null
          home_margin?: number | null
          home_missing_input_count?: number | null
          home_qb_out?: boolean | null
          home_spread?: number | null
          home_team: string
          home_team_id?: number | null
          margin_sd?: number | null
          margin_total_correlation?: number | null
          market_history_home_margin?: number | null
          market_history_total?: number | null
          market_history_total_weight?: number | null
          market_history_weight?: number | null
          market_home_spread?: number | null
          market_informed_away_points?: number | null
          market_informed_home_margin?: number | null
          market_informed_home_points?: number | null
          market_informed_home_spread?: number | null
          market_informed_total?: number | null
          market_total_weight?: number | null
          market_weight?: number | null
          model_total?: number | null
          model_version: string
          neutral_site?: boolean | null
          published_at?: string | null
          pure_home_margin?: number | null
          pure_home_spread?: number | null
          qb_availability_points?: number | null
          season: number
          start_date?: string | null
          total_sd?: number | null
          week: number
        }
        Update: {
          as_of?: string
          away_classification?: string | null
          away_missing_input_count?: number | null
          away_qb_out?: boolean | null
          away_team?: string
          away_team_id?: number | null
          conference_game?: boolean | null
          degrees_of_freedom?: number | null
          distribution?: string | null
          expected_away_points?: number | null
          expected_home_points?: number | null
          game_id?: number
          home_classification?: string | null
          home_field_points?: number | null
          home_margin?: number | null
          home_missing_input_count?: number | null
          home_qb_out?: boolean | null
          home_spread?: number | null
          home_team?: string
          home_team_id?: number | null
          margin_sd?: number | null
          margin_total_correlation?: number | null
          market_history_home_margin?: number | null
          market_history_total?: number | null
          market_history_total_weight?: number | null
          market_history_weight?: number | null
          market_home_spread?: number | null
          market_informed_away_points?: number | null
          market_informed_home_margin?: number | null
          market_informed_home_points?: number | null
          market_informed_home_spread?: number | null
          market_informed_total?: number | null
          market_total_weight?: number | null
          market_weight?: number | null
          model_total?: number | null
          model_version?: string
          neutral_site?: boolean | null
          published_at?: string | null
          pure_home_margin?: number | null
          pure_home_spread?: number | null
          qb_availability_points?: number | null
          season?: number
          start_date?: string | null
          total_sd?: number | null
          week?: number
        }
        Relationships: []
      }
      graded_games: {
        Row: {
          actual_margin: number | null
          actual_total: number | null
          away_classification: string | null
          away_missing_input_count: number | null
          away_points: number | null
          away_team: string | null
          away_team_id: number | null
          closing_source: string | null
          closing_spread: number | null
          closing_total: number | null
          conference_game: boolean | null
          degrees_of_freedom: number | null
          distribution: string | null
          forecast_as_of: string
          forecast_market_home_spread: number | null
          forecast_published_at: string | null
          forecast_week: number | null
          game_id: number
          graded_at: string | null
          home_classification: string | null
          home_missing_input_count: number | null
          home_points: number | null
          home_team: string | null
          home_team_id: number | null
          home_win_probability: number | null
          margin_sd: number | null
          market_informed_home_margin: number | null
          market_informed_total: number | null
          market_weight: number | null
          model_total: number | null
          model_version: string
          n_spread_offers: number | null
          n_total_offers: number | null
          neutral_site: boolean | null
          probability_method: string | null
          pure_home_margin: number | null
          score_source: string | null
          season: number
          season_type: string | null
          source_ingested_at: string | null
          start_date: string | null
          total_sd: number | null
          week: number
        }
        Insert: {
          actual_margin?: number | null
          actual_total?: number | null
          away_classification?: string | null
          away_missing_input_count?: number | null
          away_points?: number | null
          away_team?: string | null
          away_team_id?: number | null
          closing_source?: string | null
          closing_spread?: number | null
          closing_total?: number | null
          conference_game?: boolean | null
          degrees_of_freedom?: number | null
          distribution?: string | null
          forecast_as_of: string
          forecast_market_home_spread?: number | null
          forecast_published_at?: string | null
          forecast_week?: number | null
          game_id: number
          graded_at?: string | null
          home_classification?: string | null
          home_missing_input_count?: number | null
          home_points?: number | null
          home_team?: string | null
          home_team_id?: number | null
          home_win_probability?: number | null
          margin_sd?: number | null
          market_informed_home_margin?: number | null
          market_informed_total?: number | null
          market_weight?: number | null
          model_total?: number | null
          model_version: string
          n_spread_offers?: number | null
          n_total_offers?: number | null
          neutral_site?: boolean | null
          probability_method?: string | null
          pure_home_margin?: number | null
          score_source?: string | null
          season: number
          season_type?: string | null
          source_ingested_at?: string | null
          start_date?: string | null
          total_sd?: number | null
          week: number
        }
        Update: {
          actual_margin?: number | null
          actual_total?: number | null
          away_classification?: string | null
          away_missing_input_count?: number | null
          away_points?: number | null
          away_team?: string | null
          away_team_id?: number | null
          closing_source?: string | null
          closing_spread?: number | null
          closing_total?: number | null
          conference_game?: boolean | null
          degrees_of_freedom?: number | null
          distribution?: string | null
          forecast_as_of?: string
          forecast_market_home_spread?: number | null
          forecast_published_at?: string | null
          forecast_week?: number | null
          game_id?: number
          graded_at?: string | null
          home_classification?: string | null
          home_missing_input_count?: number | null
          home_points?: number | null
          home_team?: string | null
          home_team_id?: number | null
          home_win_probability?: number | null
          margin_sd?: number | null
          market_informed_home_margin?: number | null
          market_informed_total?: number | null
          market_weight?: number | null
          model_total?: number | null
          model_version?: string
          n_spread_offers?: number | null
          n_total_offers?: number | null
          neutral_site?: boolean | null
          probability_method?: string | null
          pure_home_margin?: number | null
          score_source?: string | null
          season?: number
          season_type?: string | null
          source_ingested_at?: string | null
          start_date?: string | null
          total_sd?: number | null
          week?: number
        }
        Relationships: []
      }
      heisman_board: {
        Row: {
          ap_rank: number | null
          as_of: string
          athlete_id: string
          athlete_name: string
          defensive_interceptions: number | null
          games: number
          interceptions: number | null
          model_version: string
          pass_touchdowns: number | null
          pass_yards: number | null
          position: string | null
          predicted_rank: number
          predicted_share: number
          rank_gap: number | null
          receiving_touchdowns: number | null
          receiving_yards: number | null
          rush_touchdowns: number | null
          rush_yards: number | null
          sacks: number | null
          season: number
          tackles: number | null
          team: string
          total_touchdowns: number | null
          value_rank: number | null
          week: number
          win_pct: number | null
        }
        Insert: {
          ap_rank?: number | null
          as_of: string
          athlete_id: string
          athlete_name: string
          defensive_interceptions?: number | null
          games: number
          interceptions?: number | null
          model_version: string
          pass_touchdowns?: number | null
          pass_yards?: number | null
          position?: string | null
          predicted_rank: number
          predicted_share: number
          rank_gap?: number | null
          receiving_touchdowns?: number | null
          receiving_yards?: number | null
          rush_touchdowns?: number | null
          rush_yards?: number | null
          sacks?: number | null
          season: number
          tackles?: number | null
          team: string
          total_touchdowns?: number | null
          value_rank?: number | null
          week: number
          win_pct?: number | null
        }
        Update: {
          ap_rank?: number | null
          as_of?: string
          athlete_id?: string
          athlete_name?: string
          defensive_interceptions?: number | null
          games?: number
          interceptions?: number | null
          model_version?: string
          pass_touchdowns?: number | null
          pass_yards?: number | null
          position?: string | null
          predicted_rank?: number
          predicted_share?: number
          rank_gap?: number | null
          receiving_touchdowns?: number | null
          receiving_yards?: number | null
          rush_touchdowns?: number | null
          rush_yards?: number | null
          sacks?: number | null
          season?: number
          tackles?: number | null
          team?: string
          total_touchdowns?: number | null
          value_rank?: number | null
          week?: number
          win_pct?: number | null
        }
        Relationships: []
      }
      heisman_history: {
        Row: {
          actual_share: number
          actual_winner: string
          actual_winner_predicted_rank: number | null
          actual_winner_predicted_share: number
          actual_winner_team: string
          predicted_winner: string
          predicted_winner_share: number
          predicted_winner_team: string
          season: number
          top_three_hit: boolean
          winner_hit: boolean
          winner_value_rank: number | null
        }
        Insert: {
          actual_share: number
          actual_winner: string
          actual_winner_predicted_rank?: number | null
          actual_winner_predicted_share: number
          actual_winner_team: string
          predicted_winner: string
          predicted_winner_share: number
          predicted_winner_team: string
          season: number
          top_three_hit: boolean
          winner_hit: boolean
          winner_value_rank?: number | null
        }
        Update: {
          actual_share?: number
          actual_winner?: string
          actual_winner_predicted_rank?: number | null
          actual_winner_predicted_share?: number
          actual_winner_team?: string
          predicted_winner?: string
          predicted_winner_share?: number
          predicted_winner_team?: string
          season?: number
          top_three_hit?: boolean
          winner_hit?: boolean
          winner_value_rank?: number | null
        }
        Relationships: []
      }
      line_timing: {
        Row: {
          closed: number[] | null
          closed_at: string | null
          decided: number[] | null
          decided_at: string | null
          game_id: number
          opened: number[] | null
          season: number
        }
        Insert: {
          closed?: number[] | null
          closed_at?: string | null
          decided?: number[] | null
          decided_at?: string | null
          game_id: number
          opened?: number[] | null
          season: number
        }
        Update: {
          closed?: number[] | null
          closed_at?: string | null
          decided?: number[] | null
          decided_at?: string | null
          game_id?: number
          opened?: number[] | null
          season?: number
        }
        Relationships: []
      }
      live_win_probability: {
        Row: {
          game_id: number
          payload: Json
          updated_at: string
        }
        Insert: {
          game_id: number
          payload: Json
          updated_at: string
        }
        Update: {
          game_id?: number
          payload?: Json
          updated_at?: string
        }
        Relationships: []
      }
      market_comparisons: {
        Row: {
          away_team: string | null
          best_offer_bet_link: string | null
          best_offer_edge_points: number | null
          best_offer_edge_standardized: number | null
          best_offer_event_link: string | null
          best_offer_expected_value_per_unit: number | null
          best_offer_market: string | null
          best_offer_market_link: string | null
          best_offer_model_cover_probability: number | null
          best_offer_model_fair_price: number | null
          best_offer_point: number | null
          best_offer_price: number | null
          best_offer_provider: string | null
          best_offer_provider_key: string | null
          best_offer_provider_last_update: string | null
          best_offer_selection: string | null
          executable_offer_available: boolean | null
          game_id: number
          home_team: string | null
          margin_sd: number | null
          market_available: boolean | null
          model_as_of: string | null
          model_home_spread: number | null
          model_total: number | null
          priced_offer_available: boolean | null
          recommendation_status: string | null
          review_status: string | null
          start_date: string | null
          total_sd: number | null
        }
        Insert: {
          away_team?: string | null
          best_offer_bet_link?: string | null
          best_offer_edge_points?: number | null
          best_offer_edge_standardized?: number | null
          best_offer_event_link?: string | null
          best_offer_expected_value_per_unit?: number | null
          best_offer_market?: string | null
          best_offer_market_link?: string | null
          best_offer_model_cover_probability?: number | null
          best_offer_model_fair_price?: number | null
          best_offer_point?: number | null
          best_offer_price?: number | null
          best_offer_provider?: string | null
          best_offer_provider_key?: string | null
          best_offer_provider_last_update?: string | null
          best_offer_selection?: string | null
          executable_offer_available?: boolean | null
          game_id: number
          home_team?: string | null
          margin_sd?: number | null
          market_available?: boolean | null
          model_as_of?: string | null
          model_home_spread?: number | null
          model_total?: number | null
          priced_offer_available?: boolean | null
          recommendation_status?: string | null
          review_status?: string | null
          start_date?: string | null
          total_sd?: number | null
        }
        Update: {
          away_team?: string | null
          best_offer_bet_link?: string | null
          best_offer_edge_points?: number | null
          best_offer_edge_standardized?: number | null
          best_offer_event_link?: string | null
          best_offer_expected_value_per_unit?: number | null
          best_offer_market?: string | null
          best_offer_market_link?: string | null
          best_offer_model_cover_probability?: number | null
          best_offer_model_fair_price?: number | null
          best_offer_point?: number | null
          best_offer_price?: number | null
          best_offer_provider?: string | null
          best_offer_provider_key?: string | null
          best_offer_provider_last_update?: string | null
          best_offer_selection?: string | null
          executable_offer_available?: boolean | null
          game_id?: number
          home_team?: string | null
          margin_sd?: number | null
          market_available?: boolean | null
          model_as_of?: string | null
          model_home_spread?: number | null
          model_total?: number | null
          priced_offer_available?: boolean | null
          recommendation_status?: string | null
          review_status?: string | null
          start_date?: string | null
          total_sd?: number | null
        }
        Relationships: []
      }
      performance_metrics: {
        Row: {
          brier_score: number | null
          closer_than_market_share: number | null
          closing_source_games: Json | null
          computed_at: string | null
          coverage_50: number | null
          coverage_80: number | null
          coverage_90: number | null
          games: number | null
          games_with_market: number | null
          log_loss: number | null
          margin_bias: number | null
          margin_mae: number | null
          margin_rmse: number | null
          market_mae: number | null
          model_minus_market_mae: number | null
          model_minus_market_mae_hi_95: number | null
          model_minus_market_mae_lo_95: number | null
          prediction_source: string
          probability_games: number | null
          season: number
          segment: string
          segment_kind: string
          segment_order: number | null
          thin_sample: boolean | null
          total_bias: number | null
          total_games: number | null
          total_mae: number | null
          total_rmse: number | null
        }
        Insert: {
          brier_score?: number | null
          closer_than_market_share?: number | null
          closing_source_games?: Json | null
          computed_at?: string | null
          coverage_50?: number | null
          coverage_80?: number | null
          coverage_90?: number | null
          games?: number | null
          games_with_market?: number | null
          log_loss?: number | null
          margin_bias?: number | null
          margin_mae?: number | null
          margin_rmse?: number | null
          market_mae?: number | null
          model_minus_market_mae?: number | null
          model_minus_market_mae_hi_95?: number | null
          model_minus_market_mae_lo_95?: number | null
          prediction_source: string
          probability_games?: number | null
          season: number
          segment: string
          segment_kind: string
          segment_order?: number | null
          thin_sample?: boolean | null
          total_bias?: number | null
          total_games?: number | null
          total_mae?: number | null
          total_rmse?: number | null
        }
        Update: {
          brier_score?: number | null
          closer_than_market_share?: number | null
          closing_source_games?: Json | null
          computed_at?: string | null
          coverage_50?: number | null
          coverage_80?: number | null
          coverage_90?: number | null
          games?: number | null
          games_with_market?: number | null
          log_loss?: number | null
          margin_bias?: number | null
          margin_mae?: number | null
          margin_rmse?: number | null
          market_mae?: number | null
          model_minus_market_mae?: number | null
          model_minus_market_mae_hi_95?: number | null
          model_minus_market_mae_lo_95?: number | null
          prediction_source?: string
          probability_games?: number | null
          season?: number
          segment?: string
          segment_kind?: string
          segment_order?: number | null
          thin_sample?: boolean | null
          total_bias?: number | null
          total_games?: number | null
          total_mae?: number | null
          total_rmse?: number | null
        }
        Relationships: []
      }
      player_grade_validation: {
        Row: {
          computed_at: string
          diff_grade_minus_epa: number
          diff_hi_95: number | null
          diff_lo_95: number | null
          eval_kind: string
          grade_model_version: string
          holdout_status: string
          input_value_model_version: string
          model_sha: string
          players: number
          position_group: string
          seasons: string
          served_model_versions: string
          spearman_epa_credit: number
          spearman_games: number | null
          spearman_grade: number
          spearman_qbr: number | null
          spearman_value_above_replacement: number | null
        }
        Insert: {
          computed_at: string
          diff_grade_minus_epa: number
          diff_hi_95?: number | null
          diff_lo_95?: number | null
          eval_kind: string
          grade_model_version: string
          holdout_status: string
          input_value_model_version: string
          model_sha: string
          players: number
          position_group: string
          seasons: string
          served_model_versions: string
          spearman_epa_credit: number
          spearman_games?: number | null
          spearman_grade: number
          spearman_qbr?: number | null
          spearman_value_above_replacement?: number | null
        }
        Update: {
          computed_at?: string
          diff_grade_minus_epa?: number
          diff_hi_95?: number | null
          diff_lo_95?: number | null
          eval_kind?: string
          grade_model_version?: string
          holdout_status?: string
          input_value_model_version?: string
          model_sha?: string
          players?: number
          position_group?: string
          seasons?: string
          served_model_versions?: string
          spearman_epa_credit?: number
          spearman_games?: number | null
          spearman_grade?: number
          spearman_qbr?: number | null
          spearman_value_above_replacement?: number | null
        }
        Relationships: []
      }
      player_model_meta: {
        Row: {
          as_of: string
          credit_shares: string
          fcs_opponent_weight: number
          heisman_ballot_share_covered: number | null
          heisman_coefficients: string
          heisman_evaluation_kind: string | null
          heisman_evaluation_seasons: number | null
          heisman_evaluation_week: number | null
          heisman_model_version: string
          heisman_top_three_rate: number
          heisman_training_seasons: string
          heisman_winner_hit_rate: number
          heisman_winner_pool_coverage: number | null
          opponent_prior_regression: number | null
          opponent_prior_share: number | null
          prior_games: number | null
          prior_games_by_group: string | null
          qualifying_games: number
          reliability: string
          replacement_percentile: number
          season: number
          value_model_version: string
        }
        Insert: {
          as_of: string
          credit_shares: string
          fcs_opponent_weight: number
          heisman_ballot_share_covered?: number | null
          heisman_coefficients: string
          heisman_evaluation_kind?: string | null
          heisman_evaluation_seasons?: number | null
          heisman_evaluation_week?: number | null
          heisman_model_version: string
          heisman_top_three_rate: number
          heisman_training_seasons: string
          heisman_winner_hit_rate: number
          heisman_winner_pool_coverage?: number | null
          opponent_prior_regression?: number | null
          opponent_prior_share?: number | null
          prior_games?: number | null
          prior_games_by_group?: string | null
          qualifying_games?: number
          reliability: string
          replacement_percentile: number
          season: number
          value_model_version: string
        }
        Update: {
          as_of?: string
          credit_shares?: string
          fcs_opponent_weight?: number
          heisman_ballot_share_covered?: number | null
          heisman_coefficients?: string
          heisman_evaluation_kind?: string | null
          heisman_evaluation_seasons?: number | null
          heisman_evaluation_week?: number | null
          heisman_model_version?: string
          heisman_top_three_rate?: number
          heisman_training_seasons?: string
          heisman_winner_hit_rate?: number
          heisman_winner_pool_coverage?: number | null
          opponent_prior_regression?: number | null
          opponent_prior_share?: number | null
          prior_games?: number | null
          prior_games_by_group?: string | null
          qualifying_games?: number
          reliability?: string
          replacement_percentile?: number
          season?: number
          value_model_version?: string
        }
        Relationships: []
      }
      player_season_stats: {
        Row: {
          athlete_id: string
          position_group: string
          season: number
          stats: number[]
          updated_at: string
          week: number
        }
        Insert: {
          athlete_id: string
          position_group: string
          season: number
          stats: number[]
          updated_at?: string
          week: number
        }
        Update: {
          athlete_id?: string
          position_group?: string
          season?: number
          stats?: number[]
          updated_at?: string
          week?: number
        }
        Relationships: []
      }
      player_values: {
        Row: {
          adjusted_epa: number
          adjusted_per_game: number
          adjusted_rate: number
          as_of: string
          athlete_id: string
          athlete_name: string
          classification: string | null
          fcs_play_share: number
          games: number
          model_version: string
          overall_rank: number
          plays: number
          position: string | null
          position_group: string
          position_rank: number
          raw_epa: number
          replacement_per_game: number
          season: number
          shrunk_per_game: number
          team: string
          team_id: number | null
          value_above_replacement: number
          week: number
          wpa: number
        }
        Insert: {
          adjusted_epa: number
          adjusted_per_game?: number
          adjusted_rate: number
          as_of: string
          athlete_id: string
          athlete_name: string
          classification?: string | null
          fcs_play_share: number
          games: number
          model_version: string
          overall_rank: number
          plays: number
          position?: string | null
          position_group: string
          position_rank: number
          raw_epa: number
          replacement_per_game?: number
          season: number
          shrunk_per_game?: number
          team: string
          team_id?: number | null
          value_above_replacement: number
          week: number
          wpa: number
        }
        Update: {
          adjusted_epa?: number
          adjusted_per_game?: number
          adjusted_rate?: number
          as_of?: string
          athlete_id?: string
          athlete_name?: string
          classification?: string | null
          fcs_play_share?: number
          games?: number
          model_version?: string
          overall_rank?: number
          plays?: number
          position?: string | null
          position_group?: string
          position_rank?: number
          raw_epa?: number
          replacement_per_game?: number
          season?: number
          shrunk_per_game?: number
          team?: string
          team_id?: number | null
          value_above_replacement?: number
          week?: number
          wpa?: number
        }
        Relationships: []
      }
      playoff_forecasts: {
        Row: {
          payload: Json
          published_at: string
          season: number
        }
        Insert: {
          payload: Json
          published_at?: string
          season: number
        }
        Update: {
          payload?: Json
          published_at?: string
          season?: number
        }
        Relationships: []
      }
      position_traits: {
        Row: {
          as_of: string
          athlete_id: string
          athlete_name: string | null
          games: number | null
          in_grade: boolean
          kind: string | null
          model_version: string
          percentile: number | null
          points_above_replacement: number | null
          position_group: string
          season: number
          team: string | null
          team_id: number | null
          trait: string
          uncertainty: number | null
          value: number | null
          week: number
        }
        Insert: {
          as_of: string
          athlete_id: string
          athlete_name?: string | null
          games?: number | null
          in_grade: boolean
          kind?: string | null
          model_version: string
          percentile?: number | null
          points_above_replacement?: number | null
          position_group: string
          season: number
          team?: string | null
          team_id?: number | null
          trait: string
          uncertainty?: number | null
          value?: number | null
          week: number
        }
        Update: {
          as_of?: string
          athlete_id?: string
          athlete_name?: string | null
          games?: number | null
          in_grade?: boolean
          kind?: string | null
          model_version?: string
          percentile?: number | null
          points_above_replacement?: number | null
          position_group?: string
          season?: number
          team?: string | null
          team_id?: number | null
          trait?: string
          uncertainty?: number | null
          value?: number | null
          week?: number
        }
        Relationships: []
      }
      qb_availability: {
        Row: {
          notes: string | null
          player: string
          reported_at: string
          season: number
          source: string
          source_url: string | null
          status: string
          team: string
          updated_at: string
          week: number
        }
        Insert: {
          notes?: string | null
          player: string
          reported_at: string
          season: number
          source: string
          source_url?: string | null
          status: string
          team: string
          updated_at?: string
          week: number
        }
        Update: {
          notes?: string | null
          player?: string
          reported_at?: string
          season?: number
          source?: string
          source_url?: string | null
          status?: string
          team?: string
          updated_at?: string
          week?: number
        }
        Relationships: []
      }
      recommendation_decisions: {
        Row: {
          away_missing_input_count: number | null
          away_points: number | null
          away_team: string
          closing_point: number | null
          closing_price: number | null
          closing_probability: number | null
          closing_source: string | null
          clv_market_points: number | null
          clv_market_probability: number | null
          clv_points: number | null
          decision_at: string
          decision_forecast: Json | null
          decision_market_point: number | null
          decision_market_probability: number | null
          degrees_of_freedom: number | null
          edge_points: number | null
          expected_value_per_unit: number | null
          forecast_as_of: string
          game_id: number
          graded_at: string | null
          home_missing_input_count: number | null
          home_points: number | null
          home_team: string
          margin_sd: number
          market: string
          market_fetched_at: string | null
          market_total: number | null
          match_score: number | null
          model_home_margin: number
          model_total: number
          model_version: string
          odds_api_event_id: string | null
          outcome: string
          point: number | null
          policy_version: string
          price: number | null
          pricing_context: Json | null
          probability_edge: number | null
          profit_units: number | null
          provider: string | null
          provider_key: string | null
          provider_last_update: string | null
          provider_start_date: string | null
          published_at: string
          push_probability: number | null
          reason: string
          season: number
          selection: string | null
          settlement_reason: string | null
          side: string | null
          stake_units: number
          start_date: string
          status: string
          total_sd: number
          week: number
          win_probability: number | null
        }
        Insert: {
          away_missing_input_count?: number | null
          away_points?: number | null
          away_team: string
          closing_point?: number | null
          closing_price?: number | null
          closing_probability?: number | null
          closing_source?: string | null
          clv_market_points?: number | null
          clv_market_probability?: number | null
          clv_points?: number | null
          decision_at: string
          decision_forecast?: Json | null
          decision_market_point?: number | null
          decision_market_probability?: number | null
          degrees_of_freedom?: number | null
          edge_points?: number | null
          expected_value_per_unit?: number | null
          forecast_as_of: string
          game_id: number
          graded_at?: string | null
          home_missing_input_count?: number | null
          home_points?: number | null
          home_team: string
          margin_sd: number
          market: string
          market_fetched_at?: string | null
          market_total?: number | null
          match_score?: number | null
          model_home_margin: number
          model_total: number
          model_version: string
          odds_api_event_id?: string | null
          outcome?: string
          point?: number | null
          policy_version: string
          price?: number | null
          pricing_context?: Json | null
          probability_edge?: number | null
          profit_units?: number | null
          provider?: string | null
          provider_key?: string | null
          provider_last_update?: string | null
          provider_start_date?: string | null
          published_at?: string
          push_probability?: number | null
          reason: string
          season: number
          selection?: string | null
          settlement_reason?: string | null
          side?: string | null
          stake_units: number
          start_date: string
          status: string
          total_sd: number
          week: number
          win_probability?: number | null
        }
        Update: {
          away_missing_input_count?: number | null
          away_points?: number | null
          away_team?: string
          closing_point?: number | null
          closing_price?: number | null
          closing_probability?: number | null
          closing_source?: string | null
          clv_market_points?: number | null
          clv_market_probability?: number | null
          clv_points?: number | null
          decision_at?: string
          decision_forecast?: Json | null
          decision_market_point?: number | null
          decision_market_probability?: number | null
          degrees_of_freedom?: number | null
          edge_points?: number | null
          expected_value_per_unit?: number | null
          forecast_as_of?: string
          game_id?: number
          graded_at?: string | null
          home_missing_input_count?: number | null
          home_points?: number | null
          home_team?: string
          margin_sd?: number
          market?: string
          market_fetched_at?: string | null
          market_total?: number | null
          match_score?: number | null
          model_home_margin?: number
          model_total?: number
          model_version?: string
          odds_api_event_id?: string | null
          outcome?: string
          point?: number | null
          policy_version?: string
          price?: number | null
          pricing_context?: Json | null
          probability_edge?: number | null
          profit_units?: number | null
          provider?: string | null
          provider_key?: string | null
          provider_last_update?: string | null
          provider_start_date?: string | null
          published_at?: string
          push_probability?: number | null
          reason?: string
          season?: number
          selection?: string | null
          settlement_reason?: string | null
          side?: string | null
          stake_units?: number
          start_date?: string
          status?: string
          total_sd?: number
          week?: number
          win_probability?: number | null
        }
        Relationships: []
      }
      recommendations: {
        Row: {
          away_missing_input_count: number | null
          away_points: number | null
          away_team: string
          closing_point: number | null
          closing_price: number | null
          closing_probability: number | null
          closing_source: string | null
          clv_market_points: number | null
          clv_market_probability: number | null
          clv_points: number | null
          decision_at: string
          decision_forecast: Json | null
          decision_market_point: number | null
          decision_market_probability: number | null
          degrees_of_freedom: number | null
          edge_points: number | null
          expected_value_per_unit: number | null
          forecast_as_of: string
          game_id: number
          graded_at: string | null
          home_missing_input_count: number | null
          home_points: number | null
          home_team: string
          margin_sd: number
          market: string
          market_fetched_at: string | null
          market_total: number | null
          match_score: number | null
          model_home_margin: number
          model_total: number
          model_version: string
          odds_api_event_id: string | null
          outcome: string
          point: number | null
          policy_version: string
          price: number | null
          pricing_context: Json | null
          probability_edge: number | null
          profit_units: number | null
          provider: string | null
          provider_key: string | null
          provider_last_update: string | null
          provider_start_date: string | null
          published_at: string
          push_probability: number | null
          reason: string
          season: number
          selection: string | null
          settlement_reason: string | null
          side: string | null
          stake_units: number
          start_date: string
          status: string
          total_sd: number
          week: number
          win_probability: number | null
        }
        Insert: {
          away_missing_input_count?: number | null
          away_points?: number | null
          away_team: string
          closing_point?: number | null
          closing_price?: number | null
          closing_probability?: number | null
          closing_source?: string | null
          clv_market_points?: number | null
          clv_market_probability?: number | null
          clv_points?: number | null
          decision_at: string
          decision_forecast?: Json | null
          decision_market_point?: number | null
          decision_market_probability?: number | null
          degrees_of_freedom?: number | null
          edge_points?: number | null
          expected_value_per_unit?: number | null
          forecast_as_of: string
          game_id: number
          graded_at?: string | null
          home_missing_input_count?: number | null
          home_points?: number | null
          home_team: string
          margin_sd: number
          market: string
          market_fetched_at?: string | null
          market_total?: number | null
          match_score?: number | null
          model_home_margin: number
          model_total: number
          model_version: string
          odds_api_event_id?: string | null
          outcome?: string
          point?: number | null
          policy_version: string
          price?: number | null
          pricing_context?: Json | null
          probability_edge?: number | null
          profit_units?: number | null
          provider?: string | null
          provider_key?: string | null
          provider_last_update?: string | null
          provider_start_date?: string | null
          published_at?: string
          push_probability?: number | null
          reason: string
          season: number
          selection?: string | null
          settlement_reason?: string | null
          side?: string | null
          stake_units: number
          start_date: string
          status: string
          total_sd: number
          week: number
          win_probability?: number | null
        }
        Update: {
          away_missing_input_count?: number | null
          away_points?: number | null
          away_team?: string
          closing_point?: number | null
          closing_price?: number | null
          closing_probability?: number | null
          closing_source?: string | null
          clv_market_points?: number | null
          clv_market_probability?: number | null
          clv_points?: number | null
          decision_at?: string
          decision_forecast?: Json | null
          decision_market_point?: number | null
          decision_market_probability?: number | null
          degrees_of_freedom?: number | null
          edge_points?: number | null
          expected_value_per_unit?: number | null
          forecast_as_of?: string
          game_id?: number
          graded_at?: string | null
          home_missing_input_count?: number | null
          home_points?: number | null
          home_team?: string
          margin_sd?: number
          market?: string
          market_fetched_at?: string | null
          market_total?: number | null
          match_score?: number | null
          model_home_margin?: number
          model_total?: number
          model_version?: string
          odds_api_event_id?: string | null
          outcome?: string
          point?: number | null
          policy_version?: string
          price?: number | null
          pricing_context?: Json | null
          probability_edge?: number | null
          profit_units?: number | null
          provider?: string | null
          provider_key?: string | null
          provider_last_update?: string | null
          provider_start_date?: string | null
          published_at?: string
          push_probability?: number | null
          reason?: string
          season?: number
          selection?: string | null
          settlement_reason?: string | null
          side?: string | null
          stake_units?: number
          start_date?: string
          status?: string
          total_sd?: number
          week?: number
          win_probability?: number | null
        }
        Relationships: []
      }
      recommendations_archive_20261012_week7_v8: {
        Row: {
          archive_reason: string | null
          archived_at: string | null
          away_missing_input_count: number | null
          away_points: number | null
          away_team: string | null
          closing_point: number | null
          closing_price: number | null
          closing_source: string | null
          clv_points: number | null
          decision_at: string | null
          decision_forecast: Json | null
          degrees_of_freedom: number | null
          edge_points: number | null
          expected_value_per_unit: number | null
          forecast_as_of: string | null
          game_id: number | null
          graded_at: string | null
          home_missing_input_count: number | null
          home_points: number | null
          home_team: string | null
          margin_sd: number | null
          market: string | null
          market_fetched_at: string | null
          market_total: number | null
          match_score: number | null
          model_home_margin: number | null
          model_total: number | null
          model_version: string | null
          odds_api_event_id: string | null
          outcome: string | null
          point: number | null
          policy_version: string | null
          price: number | null
          pricing_context: Json | null
          probability_edge: number | null
          profit_units: number | null
          provider: string | null
          provider_key: string | null
          provider_last_update: string | null
          provider_start_date: string | null
          published_at: string | null
          push_probability: number | null
          reason: string | null
          season: number | null
          selection: string | null
          settlement_reason: string | null
          side: string | null
          stake_units: number | null
          start_date: string | null
          status: string | null
          total_sd: number | null
          week: number | null
          win_probability: number | null
        }
        Insert: {
          archive_reason?: string | null
          archived_at?: string | null
          away_missing_input_count?: number | null
          away_points?: number | null
          away_team?: string | null
          closing_point?: number | null
          closing_price?: number | null
          closing_source?: string | null
          clv_points?: number | null
          decision_at?: string | null
          decision_forecast?: Json | null
          degrees_of_freedom?: number | null
          edge_points?: number | null
          expected_value_per_unit?: number | null
          forecast_as_of?: string | null
          game_id?: number | null
          graded_at?: string | null
          home_missing_input_count?: number | null
          home_points?: number | null
          home_team?: string | null
          margin_sd?: number | null
          market?: string | null
          market_fetched_at?: string | null
          market_total?: number | null
          match_score?: number | null
          model_home_margin?: number | null
          model_total?: number | null
          model_version?: string | null
          odds_api_event_id?: string | null
          outcome?: string | null
          point?: number | null
          policy_version?: string | null
          price?: number | null
          pricing_context?: Json | null
          probability_edge?: number | null
          profit_units?: number | null
          provider?: string | null
          provider_key?: string | null
          provider_last_update?: string | null
          provider_start_date?: string | null
          published_at?: string | null
          push_probability?: number | null
          reason?: string | null
          season?: number | null
          selection?: string | null
          settlement_reason?: string | null
          side?: string | null
          stake_units?: number | null
          start_date?: string | null
          status?: string | null
          total_sd?: number | null
          week?: number | null
          win_probability?: number | null
        }
        Update: {
          archive_reason?: string | null
          archived_at?: string | null
          away_missing_input_count?: number | null
          away_points?: number | null
          away_team?: string | null
          closing_point?: number | null
          closing_price?: number | null
          closing_source?: string | null
          clv_points?: number | null
          decision_at?: string | null
          decision_forecast?: Json | null
          degrees_of_freedom?: number | null
          edge_points?: number | null
          expected_value_per_unit?: number | null
          forecast_as_of?: string | null
          game_id?: number | null
          graded_at?: string | null
          home_missing_input_count?: number | null
          home_points?: number | null
          home_team?: string | null
          margin_sd?: number | null
          market?: string | null
          market_fetched_at?: string | null
          market_total?: number | null
          match_score?: number | null
          model_home_margin?: number | null
          model_total?: number | null
          model_version?: string | null
          odds_api_event_id?: string | null
          outcome?: string | null
          point?: number | null
          policy_version?: string | null
          price?: number | null
          pricing_context?: Json | null
          probability_edge?: number | null
          profit_units?: number | null
          provider?: string | null
          provider_key?: string | null
          provider_last_update?: string | null
          provider_start_date?: string | null
          published_at?: string | null
          push_probability?: number | null
          reason?: string | null
          season?: number | null
          selection?: string | null
          settlement_reason?: string | null
          side?: string | null
          stake_units?: number | null
          start_date?: string | null
          status?: string | null
          total_sd?: number | null
          week?: number | null
          win_probability?: number | null
        }
        Relationships: []
      }
      serving_anchors: {
        Row: {
          anchor_week: number
          closing_fetched_at: string | null
          closing_snapshot_id: string | null
          closing_spread: number | null
          game_id: number
          home_margin: number
          latest_provider_update: string | null
          margin_sd: number
          margin_sd_method: string | null
          market_anchor_source: string | null
          model_week: number
          n_spread_offers: number | null
          published_at: string
          season: number
        }
        Insert: {
          anchor_week: number
          closing_fetched_at?: string | null
          closing_snapshot_id?: string | null
          closing_spread?: number | null
          game_id: number
          home_margin: number
          latest_provider_update?: string | null
          margin_sd: number
          margin_sd_method?: string | null
          market_anchor_source?: string | null
          model_week: number
          n_spread_offers?: number | null
          published_at?: string
          season: number
        }
        Update: {
          anchor_week?: number
          closing_fetched_at?: string | null
          closing_snapshot_id?: string | null
          closing_spread?: number | null
          game_id?: number
          home_margin?: number
          latest_provider_update?: string | null
          margin_sd?: number
          margin_sd_method?: string | null
          market_anchor_source?: string | null
          model_week?: number
          n_spread_offers?: number | null
          published_at?: string
          season?: number
        }
        Relationships: []
      }
      team_ratings: {
        Row: {
          as_of: string
          classification: string | null
          conference: string | null
          defense_points: number | null
          expected_possessions: number | null
          forecast_alignment_points: number | null
          market_rating: number | null
          market_rating_games: number | null
          market_rating_sd: number | null
          missing_input_count: number | null
          model_version: string
          offense_points: number | null
          power_rating: number
          power_rating_sd: number | null
          scoring_environment: number | null
          season: number
          team: string
          team_id: number
          week: number
        }
        Insert: {
          as_of: string
          classification?: string | null
          conference?: string | null
          defense_points?: number | null
          expected_possessions?: number | null
          forecast_alignment_points?: number | null
          market_rating?: number | null
          market_rating_games?: number | null
          market_rating_sd?: number | null
          missing_input_count?: number | null
          model_version: string
          offense_points?: number | null
          power_rating: number
          power_rating_sd?: number | null
          scoring_environment?: number | null
          season: number
          team: string
          team_id: number
          week: number
        }
        Update: {
          as_of?: string
          classification?: string | null
          conference?: string | null
          defense_points?: number | null
          expected_possessions?: number | null
          forecast_alignment_points?: number | null
          market_rating?: number | null
          market_rating_games?: number | null
          market_rating_sd?: number | null
          missing_input_count?: number | null
          model_version?: string
          offense_points?: number | null
          power_rating?: number
          power_rating_sd?: number | null
          scoring_environment?: number | null
          season?: number
          team?: string
          team_id?: number
          week?: number
        }
        Relationships: []
      }
      team_unit_ratings: {
        Row: {
          as_of: string
          classification: string | null
          model_version: string
          pass_block: number | null
          pass_defense: number | null
          pass_offense: number | null
          run_block: number | null
          rush_defense: number | null
          rush_offense: number | null
          season: number
          source_season: number | null
          team: string
          team_id: number
          unit_history_missing: boolean
          week: number
        }
        Insert: {
          as_of: string
          classification?: string | null
          model_version: string
          pass_block?: number | null
          pass_defense?: number | null
          pass_offense?: number | null
          run_block?: number | null
          rush_defense?: number | null
          rush_offense?: number | null
          season: number
          source_season?: number | null
          team: string
          team_id: number
          unit_history_missing?: boolean
          week: number
        }
        Update: {
          as_of?: string
          classification?: string | null
          model_version?: string
          pass_block?: number | null
          pass_defense?: number | null
          pass_offense?: number | null
          run_block?: number | null
          rush_defense?: number | null
          rush_offense?: number | null
          season?: number
          source_season?: number | null
          team?: string
          team_id?: number
          unit_history_missing?: boolean
          week?: number
        }
        Relationships: []
      }
      teams: {
        Row: {
          alternate_color: string | null
          color: string | null
          logo_dark: string | null
          logo_light: string | null
          team: string
          team_id: number
        }
        Insert: {
          alternate_color?: string | null
          color?: string | null
          logo_dark?: string | null
          logo_light?: string | null
          team: string
          team_id: number
        }
        Update: {
          alternate_color?: string | null
          color?: string | null
          logo_dark?: string | null
          logo_light?: string | null
          team?: string
          team_id?: number
        }
        Relationships: []
      }
    }
    Views: {
      current_recommendations: {
        Row: {
          away_missing_input_count: number | null
          away_points: number | null
          away_team: string | null
          closing_point: number | null
          closing_price: number | null
          closing_source: string | null
          clv_points: number | null
          decision_at: string | null
          decision_forecast: Json | null
          degrees_of_freedom: number | null
          edge_points: number | null
          expected_value_per_unit: number | null
          forecast_as_of: string | null
          game_id: number | null
          graded_at: string | null
          home_missing_input_count: number | null
          home_points: number | null
          home_team: string | null
          margin_sd: number | null
          market: string | null
          market_fetched_at: string | null
          market_total: number | null
          match_score: number | null
          model_home_margin: number | null
          model_total: number | null
          model_version: string | null
          odds_api_event_id: string | null
          outcome: string | null
          point: number | null
          policy_version: string | null
          price: number | null
          pricing_context: Json | null
          probability_edge: number | null
          profit_units: number | null
          provider: string | null
          provider_key: string | null
          provider_last_update: string | null
          provider_start_date: string | null
          published_at: string | null
          push_probability: number | null
          reason: string | null
          season: number | null
          selection: string | null
          settlement_reason: string | null
          side: string | null
          stake_units: number | null
          start_date: string | null
          status: string | null
          total_sd: number | null
          week: number | null
          win_probability: number | null
        }
        Relationships: []
      }
      pick_line_value: {
        Row: {
          clv_points: number | null
          clv_probability: number | null
          game_id: number | null
          market: string | null
          market_move_points: number | null
          outcome: string | null
          point: number | null
          policy_version: string | null
          price: number | null
          reason: string | null
          season: number | null
          side: string | null
          week: number | null
        }
        Relationships: []
      }
      recommendation_performance: {
        Row: {
          average_clv_market_points: number | null
          average_clv_market_probability: number | null
          average_clv_points: number | null
          average_ev: number | null
          clv_market_points_positive_share: number | null
          clv_market_points_sample: number | null
          clv_market_probability_positive_share: number | null
          clv_market_probability_sample: number | null
          clv_positive_share: number | null
          clv_sample: number | null
          first_decision_at: string | null
          last_decision_at: string | null
          last_graded_at: string | null
          losses: number | null
          no_plays: number | null
          pending: number | null
          picks: number | null
          profit_units: number | null
          pushes: number | null
          roi: number | null
          season: number | null
          segment: string | null
          segment_kind: string | null
          staked_units: number | null
          thin_sample: boolean | null
          voids: number | null
          win_rate: number | null
          wins: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      recommendation_summary: {
        Args: { p_from?: string; p_market?: string; p_season?: number }
        Returns: {
          average_clv_market_points: number | null
          average_clv_market_probability: number | null
          average_clv_points: number | null
          average_ev: number | null
          clv_market_points_positive_share: number | null
          clv_market_points_sample: number | null
          clv_market_probability_positive_share: number | null
          clv_market_probability_sample: number | null
          clv_positive_share: number | null
          clv_sample: number | null
          first_decision_at: string | null
          last_decision_at: string | null
          last_graded_at: string | null
          losses: number | null
          no_plays: number | null
          pending: number | null
          picks: number | null
          profit_units: number | null
          pushes: number | null
          roi: number | null
          season: number | null
          segment: string | null
          segment_kind: string | null
          staked_units: number | null
          thin_sample: boolean | null
          voids: number | null
          win_rate: number | null
          wins: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "recommendation_performance"
          isOneToOne: false
          isSetofReturn: true
        }
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  lmb: {
    Tables: {
      award_boards: {
        Row: {
          award: string
          player_id: number
          player_name: string
          rank: number | null
          season: number
          stat_line: string
          team: string | null
          win_probability: number | null
          won: boolean | null
        }
        Insert: {
          award: string
          player_id: number
          player_name: string
          rank?: number | null
          season: number
          stat_line?: string
          team?: string | null
          win_probability?: number | null
          won?: boolean | null
        }
        Update: {
          award?: string
          player_id?: number
          player_name?: string
          rank?: number | null
          season?: number
          stat_line?: string
          team?: string | null
          win_probability?: number | null
          won?: boolean | null
        }
        Relationships: []
      }
      award_models: {
        Row: {
          after_announcement: boolean
          as_of: string
          award: string
          backtest: Json
          model_version: string
          season: number
        }
        Insert: {
          after_announcement: boolean
          as_of: string
          award: string
          backtest: Json
          model_version: string
          season: number
        }
        Update: {
          after_announcement?: boolean
          as_of?: string
          award?: string
          backtest?: Json
          model_version?: string
          season?: number
        }
        Relationships: []
      }
      closing_lines: {
        Row: {
          away_yes_ask: number | null
          away_yes_bid: number | null
          fetched_at: string
          game_pk: number
          home_yes_ask: number | null
          home_yes_bid: number | null
          season: number
          source: string
          start_time: string
        }
        Insert: {
          away_yes_ask?: number | null
          away_yes_bid?: number | null
          fetched_at: string
          game_pk: number
          home_yes_ask?: number | null
          home_yes_bid?: number | null
          season: number
          source?: string
          start_time: string
        }
        Update: {
          away_yes_ask?: number | null
          away_yes_bid?: number | null
          fetched_at?: string
          game_pk?: number
          home_yes_ask?: number | null
          home_yes_bid?: number | null
          season?: number
          source?: string
          start_time?: string
        }
        Relationships: []
      }
      forecast_history: {
        Row: {
          game_pk: number
          pick_price: number | null
          pick_team: string | null
          pick_tier: string | null
          published_at: string
          team: string
          win_prob: number
        }
        Insert: {
          game_pk: number
          pick_price?: number | null
          pick_team?: string | null
          pick_tier?: string | null
          published_at: string
          team: string
          win_prob: number
        }
        Update: {
          game_pk?: number
          pick_price?: number | null
          pick_team?: string | null
          pick_tier?: string | null
          published_at?: string
          team?: string
          win_prob?: number
        }
        Relationships: []
      }
      games: {
        Row: {
          away_score: number | null
          away_team: string
          away_team_id: number
          game_date: string
          game_pk: number
          game_type: string
          home_score: number | null
          home_team: string
          home_team_id: number
          scheduled_innings: number
          season: number
          start_time: string | null
          status: string
          updated_at: string
          venue: string | null
          venue_id: number
        }
        Insert: {
          away_score?: number | null
          away_team: string
          away_team_id: number
          game_date: string
          game_pk: number
          game_type: string
          home_score?: number | null
          home_team: string
          home_team_id: number
          scheduled_innings: number
          season: number
          start_time?: string | null
          status: string
          updated_at?: string
          venue?: string | null
          venue_id: number
        }
        Update: {
          away_score?: number | null
          away_team?: string
          away_team_id?: number
          game_date?: string
          game_pk?: number
          game_type?: string
          home_score?: number | null
          home_team?: string
          home_team_id?: number
          scheduled_innings?: number
          season?: number
          start_time?: string | null
          status?: string
          updated_at?: string
          venue?: string | null
          venue_id?: number
        }
        Relationships: []
      }
      model_calibration: {
        Row: {
          bin: number
          mean_obs: number
          mean_pred: number
          n: number
          season: number
          updated_at: string
        }
        Insert: {
          bin: number
          mean_obs: number
          mean_pred: number
          n: number
          season: number
          updated_at?: string
        }
        Update: {
          bin?: number
          mean_obs?: number
          mean_pred?: number
          n?: number
          season?: number
          updated_at?: string
        }
        Relationships: []
      }
      model_evaluation: {
        Row: {
          accuracy: number | null
          as_of: string
          brier: number | null
          expected_runs_mae: number | null
          kalshi_brier: number | null
          kalshi_games: number
          kalshi_log_loss: number | null
          log_loss: number | null
          model_brier_on_kalshi: number | null
          model_log_loss_on_kalshi: number | null
          n_games: number
          pick_count: number
          pick_units: number
          pick_wins: number
          season: number
          updated_at: string
          window: string
        }
        Insert: {
          accuracy?: number | null
          as_of: string
          brier?: number | null
          expected_runs_mae?: number | null
          kalshi_brier?: number | null
          kalshi_games?: number
          kalshi_log_loss?: number | null
          log_loss?: number | null
          model_brier_on_kalshi?: number | null
          model_log_loss_on_kalshi?: number | null
          n_games: number
          pick_count?: number
          pick_units?: number
          pick_wins?: number
          season: number
          updated_at?: string
          window: string
        }
        Update: {
          accuracy?: number | null
          as_of?: string
          brier?: number | null
          expected_runs_mae?: number | null
          kalshi_brier?: number | null
          kalshi_games?: number
          kalshi_log_loss?: number | null
          log_loss?: number | null
          model_brier_on_kalshi?: number | null
          model_log_loss_on_kalshi?: number | null
          n_games?: number
          pick_count?: number
          pick_units?: number
          pick_wins?: number
          season?: number
          updated_at?: string
          window?: string
        }
        Relationships: []
      }
      model_outputs: {
        Row: {
          date: string
          expected_runs: number
          expected_runs_p10: number | null
          expected_runs_p50: number | null
          expected_runs_p90: number | null
          game_pk: number
          is_home: boolean
          kalshi_ask: number | null
          kalshi_bid: number | null
          lineup_hash: string | null
          lineup_source: string
          market_prob: number | null
          opponent: string
          prediction_context: Json
          prediction_updated_at: string
          runs_hist: number[]
          sim_win_prob: number
          start_time: string | null
          team: string
          updated_at: string
          win_prob: number
          win_prob_p10: number | null
          win_prob_p90: number | null
        }
        Insert: {
          date: string
          expected_runs: number
          expected_runs_p10?: number | null
          expected_runs_p50?: number | null
          expected_runs_p90?: number | null
          game_pk: number
          is_home: boolean
          kalshi_ask?: number | null
          kalshi_bid?: number | null
          lineup_hash?: string | null
          lineup_source: string
          market_prob?: number | null
          opponent: string
          prediction_context?: Json
          prediction_updated_at: string
          runs_hist: number[]
          sim_win_prob: number
          start_time?: string | null
          team: string
          updated_at?: string
          win_prob: number
          win_prob_p10?: number | null
          win_prob_p90?: number | null
        }
        Update: {
          date?: string
          expected_runs?: number
          expected_runs_p10?: number | null
          expected_runs_p50?: number | null
          expected_runs_p90?: number | null
          game_pk?: number
          is_home?: boolean
          kalshi_ask?: number | null
          kalshi_bid?: number | null
          lineup_hash?: string | null
          lineup_source?: string
          market_prob?: number | null
          opponent?: string
          prediction_context?: Json
          prediction_updated_at?: string
          runs_hist?: number[]
          sim_win_prob?: number
          start_time?: string | null
          team?: string
          updated_at?: string
          win_prob?: number
          win_prob_p10?: number | null
          win_prob_p90?: number | null
        }
        Relationships: []
      }
      model_outputs_season: {
        Row: {
          date: string
          expected_runs: number
          expected_runs_p10: number | null
          expected_runs_p50: number | null
          expected_runs_p90: number | null
          game_pk: number
          is_home: boolean
          kalshi_ask: number | null
          kalshi_bid: number | null
          lineup_hash: string | null
          lineup_source: string
          market_prob: number | null
          opponent: string
          prediction_context: Json
          prediction_updated_at: string
          runs_hist: number[]
          sim_win_prob: number
          start_time: string | null
          team: string
          updated_at: string
          win_prob: number
          win_prob_p10: number | null
          win_prob_p90: number | null
        }
        Insert: {
          date: string
          expected_runs: number
          expected_runs_p10?: number | null
          expected_runs_p50?: number | null
          expected_runs_p90?: number | null
          game_pk: number
          is_home: boolean
          kalshi_ask?: number | null
          kalshi_bid?: number | null
          lineup_hash?: string | null
          lineup_source: string
          market_prob?: number | null
          opponent: string
          prediction_context?: Json
          prediction_updated_at: string
          runs_hist: number[]
          sim_win_prob: number
          start_time?: string | null
          team: string
          updated_at?: string
          win_prob: number
          win_prob_p10?: number | null
          win_prob_p90?: number | null
        }
        Update: {
          date?: string
          expected_runs?: number
          expected_runs_p10?: number | null
          expected_runs_p50?: number | null
          expected_runs_p90?: number | null
          game_pk?: number
          is_home?: boolean
          kalshi_ask?: number | null
          kalshi_bid?: number | null
          lineup_hash?: string | null
          lineup_source?: string
          market_prob?: number | null
          opponent?: string
          prediction_context?: Json
          prediction_updated_at?: string
          runs_hist?: number[]
          sim_win_prob?: number
          start_time?: string | null
          team?: string
          updated_at?: string
          win_prob?: number
          win_prob_p10?: number | null
          win_prob_p90?: number | null
        }
        Relationships: []
      }
      pick_slates: {
        Row: {
          date: string
          game_pks: number[]
          ranked_at: string
        }
        Insert: {
          date: string
          game_pks: number[]
          ranked_at: string
        }
        Update: {
          date?: string
          game_pks?: number[]
          ranked_at?: string
        }
        Relationships: []
      }
      player_rating_model: {
        Row: {
          details: Json
          id: number
          model_version: string
          season: number
          updated_at: string
        }
        Insert: {
          details: Json
          id?: number
          model_version: string
          season: number
          updated_at?: string
        }
        Update: {
          details?: Json
          id?: number
          model_version?: string
          season?: number
          updated_at?: string
        }
        Relationships: []
      }
      player_ratings: {
        Row: {
          age: number | null
          baserunning: number
          batting: number
          bf: number
          fielding: number
          form: number | null
          grade: number | null
          grade_hi: number | null
          grade_lo: number | null
          grade_season: number
          leverage: number
          name: string
          pa: number
          pitching: number
          player_id: number
          pos: string
          positional: number
          proj_war: number | null
          replacement: number
          season: number
          season_stats: Json | null
          team_id: number | null
          updated_at: string
          war: number
        }
        Insert: {
          age?: number | null
          baserunning: number
          batting: number
          bf: number
          fielding: number
          form?: number | null
          grade?: number | null
          grade_hi?: number | null
          grade_lo?: number | null
          grade_season: number
          leverage: number
          name: string
          pa: number
          pitching: number
          player_id: number
          pos: string
          positional: number
          proj_war?: number | null
          replacement: number
          season: number
          season_stats?: Json | null
          team_id?: number | null
          updated_at?: string
          war: number
        }
        Update: {
          age?: number | null
          baserunning?: number
          batting?: number
          bf?: number
          fielding?: number
          form?: number | null
          grade?: number | null
          grade_hi?: number | null
          grade_lo?: number | null
          grade_season?: number
          leverage?: number
          name?: string
          pa?: number
          pitching?: number
          player_id?: number
          pos?: string
          positional?: number
          proj_war?: number | null
          replacement?: number
          season?: number
          season_stats?: Json | null
          team_id?: number | null
          updated_at?: string
          war?: number
        }
        Relationships: []
      }
      playoff_odds: {
        Row: {
          as_of: string
          losses: number
          p_champion: number
          p_final: number
          p_playoffs: number
          p_zone_final: number
          p_zone_series: number
          proj_losses: number
          proj_wins: number
          season: number
          team: string
          wins: number
          zone: string
        }
        Insert: {
          as_of: string
          losses: number
          p_champion: number
          p_final: number
          p_playoffs: number
          p_zone_final: number
          p_zone_series: number
          proj_losses: number
          proj_wins: number
          season: number
          team: string
          wins: number
          zone: string
        }
        Update: {
          as_of?: string
          losses?: number
          p_champion?: number
          p_final?: number
          p_playoffs?: number
          p_zone_final?: number
          p_zone_series?: number
          proj_losses?: number
          proj_wins?: number
          season?: number
          team?: string
          wins?: number
          zone?: string
        }
        Relationships: []
      }
      prospects: {
        Row: {
          age: number
          details: Json | null
          form: number | null
          level: string
          mexican_born: boolean
          model_version: string
          name: string
          player_id: number
          raw_score: number
          role: string
          role_rank: number
          scored_at: string
          snapshot_season: number
          team: string | null
          team_id: number | null
        }
        Insert: {
          age: number
          details?: Json | null
          form?: number | null
          level: string
          mexican_born: boolean
          model_version: string
          name: string
          player_id: number
          raw_score: number
          role: string
          role_rank: number
          scored_at: string
          snapshot_season: number
          team?: string | null
          team_id?: number | null
        }
        Update: {
          age?: number
          details?: Json | null
          form?: number | null
          level?: string
          mexican_born?: boolean
          model_version?: string
          name?: string
          player_id?: number
          raw_score?: number
          role?: string
          role_rank?: number
          scored_at?: string
          snapshot_season?: number
          team?: string | null
          team_id?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      bet_ledger_v: {
        Row: {
          date: string | null
          expected_value: number | null
          fee: number | null
          game_pk: number | null
          policy: string | null
          price: number | null
          probability: number | null
          season: number | null
          status: string | null
          team: string | null
          tier: string | null
          units: number | null
          won: boolean | null
        }
        Relationships: []
      }
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  mlb: {
    Tables: {
      award_boards: {
        Row: {
          award: string
          league: string
          player_id: number
          player_name: string
          position: string
          rank: number | null
          season: number
          stat_line: string
          team: string | null
          vote_share: number | null
          win_probability: number | null
          won: boolean | null
        }
        Insert: {
          award: string
          league: string
          player_id: number
          player_name: string
          position?: string
          rank?: number | null
          season: number
          stat_line?: string
          team?: string | null
          vote_share?: number | null
          win_probability?: number | null
          won?: boolean | null
        }
        Update: {
          award?: string
          league?: string
          player_id?: number
          player_name?: string
          position?: string
          rank?: number | null
          season?: number
          stat_line?: string
          team?: string | null
          vote_share?: number | null
          win_probability?: number | null
          won?: boolean | null
        }
        Relationships: []
      }
      award_models: {
        Row: {
          as_of: string
          backtest: Json
          model: string
          model_version: string
          season: number
        }
        Insert: {
          as_of: string
          backtest: Json
          model: string
          model_version: string
          season: number
        }
        Update: {
          as_of?: string
          backtest?: Json
          model?: string
          model_version?: string
          season?: number
        }
        Relationships: []
      }
      batting_split_values: {
        Row: {
          contact_runs: number
          decision_runs: number
          pitches: number
          player_id: number
          quality_runs: number
          season: number
          split: string
          updated_at: string
        }
        Insert: {
          contact_runs: number
          decision_runs: number
          pitches: number
          player_id: number
          quality_runs: number
          season: number
          split: string
          updated_at?: string
        }
        Update: {
          contact_runs?: number
          decision_runs?: number
          pitches?: number
          player_id?: number
          quality_runs?: number
          season?: number
          split?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "batting_split_values_player_id_season_fkey"
            columns: ["player_id", "season"]
            isOneToOne: false
            referencedRelation: "batting_values"
            referencedColumns: ["player_id", "season"]
          },
        ]
      }
      batting_value_study: {
        Row: {
          model_version: string
          payload: Json
          season: number
          updated_at: string
        }
        Insert: {
          model_version: string
          payload: Json
          season: number
          updated_at?: string
        }
        Update: {
          model_version?: string
          payload?: Json
          season?: number
          updated_at?: string
        }
        Relationships: []
      }
      batting_values: {
        Row: {
          call_runs: number
          contact_runs: number
          decision_runs: number
          faced_runs: number
          pa: number
          pitches: number
          player_id: number
          player_name: string
          quality_runs: number
          raw_runs: number
          season: number
          team: string
          updated_at: string
        }
        Insert: {
          call_runs: number
          contact_runs: number
          decision_runs: number
          faced_runs: number
          pa: number
          pitches: number
          player_id: number
          player_name: string
          quality_runs: number
          raw_runs: number
          season: number
          team: string
          updated_at?: string
        }
        Update: {
          call_runs?: number
          contact_runs?: number
          decision_runs?: number
          faced_runs?: number
          pa?: number
          pitches?: number
          player_id?: number
          player_name?: string
          quality_runs?: number
          raw_runs?: number
          season?: number
          team?: string
          updated_at?: string
        }
        Relationships: []
      }
      bullpen_daily: {
        Row: {
          game_date: string
          n_relievers: number
          reliever_outs: number
          starter_outs: number
          team: string
          updated_at: string
        }
        Insert: {
          game_date: string
          n_relievers?: number
          reliever_outs?: number
          starter_outs?: number
          team: string
          updated_at?: string
        }
        Update: {
          game_date?: string
          n_relievers?: number
          reliever_outs?: number
          starter_outs?: number
          team?: string
          updated_at?: string
        }
        Relationships: []
      }
      bullpen_stats: {
        Row: {
          bb_9: number | null
          era: number | null
          fip: number | null
          hr_9: number | null
          id: number
          ip: number | null
          k_9: number | null
          rhp_ip_share: number | null
          season: number
          siera: number | null
          team: string
          whip: number | null
          xfip: number | null
        }
        Insert: {
          bb_9?: number | null
          era?: number | null
          fip?: number | null
          hr_9?: number | null
          id?: number
          ip?: number | null
          k_9?: number | null
          rhp_ip_share?: number | null
          season?: number
          siera?: number | null
          team: string
          whip?: number | null
          xfip?: number | null
        }
        Update: {
          bb_9?: number | null
          era?: number | null
          fip?: number | null
          hr_9?: number | null
          id?: number
          ip?: number | null
          k_9?: number | null
          rhp_ip_share?: number | null
          season?: number
          siera?: number | null
          team?: string
          whip?: number | null
          xfip?: number | null
        }
        Relationships: []
      }
      carry_hitters: {
        Row: {
          ab: number
          attack: number | null
          backspin: number | null
          bat_speed: number | null
          bats: string | null
          bb: number
          carry: number
          carry_raw: number
          h: number
          hbp: number
          hr: number
          lab_carry: number[] | null
          n_air: number
          pa: number
          physics: number | null
          player_id: number
          player_name: string
          season: number
          sf: number
          sidespin: number | null
          so: number
          swings: number | null
          tb: number
          team: string | null
          tilt: number | null
          updated_at: string
          whiffs: number | null
        }
        Insert: {
          ab: number
          attack?: number | null
          backspin?: number | null
          bat_speed?: number | null
          bats?: string | null
          bb: number
          carry: number
          carry_raw: number
          h: number
          hbp: number
          hr: number
          lab_carry?: number[] | null
          n_air: number
          pa: number
          physics?: number | null
          player_id: number
          player_name: string
          season: number
          sf: number
          sidespin?: number | null
          so: number
          swings?: number | null
          tb: number
          team?: string | null
          tilt?: number | null
          updated_at?: string
          whiffs?: number | null
        }
        Update: {
          ab?: number
          attack?: number | null
          backspin?: number | null
          bat_speed?: number | null
          bats?: string | null
          bb?: number
          carry?: number
          carry_raw?: number
          h?: number
          hbp?: number
          hr?: number
          lab_carry?: number[] | null
          n_air?: number
          pa?: number
          physics?: number | null
          player_id?: number
          player_name?: string
          season?: number
          sf?: number
          sidespin?: number | null
          so?: number
          swings?: number | null
          tb?: number
          team?: string | null
          tilt?: number | null
          updated_at?: string
          whiffs?: number | null
        }
        Relationships: []
      }
      carry_minors: {
        Row: {
          carry: number
          carry_raw: number
          exit_velo: number
          hr: number
          level: string
          n_air: number
          pa: number
          player_id: number
          player_name: string
          season: number
          team: string | null
          updated_at: string
        }
        Insert: {
          carry: number
          carry_raw: number
          exit_velo: number
          hr: number
          level: string
          n_air: number
          pa: number
          player_id: number
          player_name: string
          season: number
          team?: string | null
          updated_at?: string
        }
        Update: {
          carry?: number
          carry_raw?: number
          exit_velo?: number
          hr?: number
          level?: string
          n_air?: number
          pa?: number
          player_id?: number
          player_name?: string
          season?: number
          team?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      carry_study: {
        Row: {
          model_version: string
          payload: Json
          season: number
          updated_at: string
        }
        Insert: {
          model_version: string
          payload: Json
          season: number
          updated_at?: string
        }
        Update: {
          model_version?: string
          payload?: Json
          season?: number
          updated_at?: string
        }
        Relationships: []
      }
      closing_lines: {
        Row: {
          away_moneyline: number | null
          fetched_at: string
          game_pk: number
          home_moneyline: number | null
          home_spread: number | null
          n_offers: number | null
          observed_at: string
          over_price: number | null
          price_book: string | null
          season: number
          source: string
          spread_away_price: number | null
          spread_home_price: number | null
          start_time: string
          total: number | null
          under_price: number | null
        }
        Insert: {
          away_moneyline?: number | null
          fetched_at: string
          game_pk: number
          home_moneyline?: number | null
          home_spread?: number | null
          n_offers?: number | null
          observed_at: string
          over_price?: number | null
          price_book?: string | null
          season: number
          source: string
          spread_away_price?: number | null
          spread_home_price?: number | null
          start_time: string
          total?: number | null
          under_price?: number | null
        }
        Update: {
          away_moneyline?: number | null
          fetched_at?: string
          game_pk?: number
          home_moneyline?: number | null
          home_spread?: number | null
          n_offers?: number | null
          observed_at?: string
          over_price?: number | null
          price_book?: string | null
          season?: number
          source?: string
          spread_away_price?: number | null
          spread_home_price?: number | null
          start_time?: string
          total?: number | null
          under_price?: number | null
        }
        Relationships: []
      }
      experiment_runs: {
        Row: {
          best_cv_mae: number | null
          created_at: string | null
          feature_list: string[] | null
          git_sha: string | null
          hyperparameters: Json | null
          id: number
          notes: string | null
          run_date: string | null
        }
        Insert: {
          best_cv_mae?: number | null
          created_at?: string | null
          feature_list?: string[] | null
          git_sha?: string | null
          hyperparameters?: Json | null
          id?: number
          notes?: string | null
          run_date?: string | null
        }
        Update: {
          best_cv_mae?: number | null
          created_at?: string | null
          feature_list?: string[] | null
          git_sha?: string | null
          hyperparameters?: Json | null
          id?: number
          notes?: string | null
          run_date?: string | null
        }
        Relationships: []
      }
      forecast_history: {
        Row: {
          date: string
          ev_flag: string | null
          expected_runs: number | null
          game_pk: number
          kelly_quarter_ml: number | null
          kelly_quarter_rl: number | null
          kelly_quarter_total: number | null
          lineup_hash: string | null
          moneyline: number | null
          p_cover: number | null
          p_over: number | null
          p_under: number | null
          published_at: string
          recorded_at: string
          row_md5: string
          run_line_ev_flag: string | null
          spread: number | null
          spread_odds: number | null
          start_time: string | null
          team: string
          total: number | null
          total_over_odds: number | null
          total_play: string | null
          total_under_odds: number | null
          win_prob: number | null
        }
        Insert: {
          date: string
          ev_flag?: string | null
          expected_runs?: number | null
          game_pk: number
          kelly_quarter_ml?: number | null
          kelly_quarter_rl?: number | null
          kelly_quarter_total?: number | null
          lineup_hash?: string | null
          moneyline?: number | null
          p_cover?: number | null
          p_over?: number | null
          p_under?: number | null
          published_at: string
          recorded_at?: string
          row_md5: string
          run_line_ev_flag?: string | null
          spread?: number | null
          spread_odds?: number | null
          start_time?: string | null
          team: string
          total?: number | null
          total_over_odds?: number | null
          total_play?: string | null
          total_under_odds?: number | null
          win_prob?: number | null
        }
        Update: {
          date?: string
          ev_flag?: string | null
          expected_runs?: number | null
          game_pk?: number
          kelly_quarter_ml?: number | null
          kelly_quarter_rl?: number | null
          kelly_quarter_total?: number | null
          lineup_hash?: string | null
          moneyline?: number | null
          p_cover?: number | null
          p_over?: number | null
          p_under?: number | null
          published_at?: string
          recorded_at?: string
          row_md5?: string
          run_line_ev_flag?: string | null
          spread?: number | null
          spread_odds?: number | null
          start_time?: string | null
          team?: string
          total?: number | null
          total_over_odds?: number | null
          total_play?: string | null
          total_under_odds?: number | null
          win_prob?: number | null
        }
        Relationships: []
      }
      games: {
        Row: {
          away_score: number | null
          away_team: string
          created_at: string | null
          game_date: string
          game_pk: number
          game_type: string | null
          home_score: number | null
          home_team: string
          start_time: string | null
          status: string
          updated_at: string | null
          venue: string | null
        }
        Insert: {
          away_score?: number | null
          away_team: string
          created_at?: string | null
          game_date: string
          game_pk: number
          game_type?: string | null
          home_score?: number | null
          home_team: string
          start_time?: string | null
          status?: string
          updated_at?: string | null
          venue?: string | null
        }
        Update: {
          away_score?: number | null
          away_team?: string
          created_at?: string | null
          game_date?: string
          game_pk?: number
          game_type?: string | null
          home_score?: number | null
          home_team?: string
          start_time?: string | null
          status?: string
          updated_at?: string | null
          venue?: string | null
        }
        Relationships: []
      }
      grading_rules: {
        Row: {
          bet_type: string
          min_edge: number
          push_rule: string
          stake_column: string
          stake_rule: string
        }
        Insert: {
          bet_type: string
          min_edge: number
          push_rule: string
          stake_column: string
          stake_rule: string
        }
        Update: {
          bet_type?: string
          min_edge?: number
          push_rule?: string
          stake_column?: string
          stake_rule?: string
        }
        Relationships: []
      }
      live_evaluation_completions: {
        Row: {
          completed_at: string
          eval_date: string
          game_pk: number
          input_version: string
        }
        Insert: {
          completed_at?: string
          eval_date: string
          game_pk: number
          input_version: string
        }
        Update: {
          completed_at?: string
          eval_date?: string
          game_pk?: number
          input_version?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_evaluation_completions_game_pk_fkey"
            columns: ["game_pk"]
            isOneToOne: true
            referencedRelation: "games"
            referencedColumns: ["game_pk"]
          },
        ]
      }
      live_win_probability: {
        Row: {
          game_pk: number
          payload: Json
          source_timestamp: string
          updated_at: string
        }
        Insert: {
          game_pk: number
          payload: Json
          source_timestamp: string
          updated_at: string
        }
        Update: {
          game_pk?: number
          payload?: Json
          source_timestamp?: string
          updated_at?: string
        }
        Relationships: []
      }
      model_calibration: {
        Row: {
          bin_mid: number
          count: number | null
          created_at: string | null
          date: string
          id: number
          observed_rate: number | null
          predicted_mean: number | null
        }
        Insert: {
          bin_mid: number
          count?: number | null
          created_at?: string | null
          date: string
          id?: number
          observed_rate?: number | null
          predicted_mean?: number | null
        }
        Update: {
          bin_mid?: number
          count?: number | null
          created_at?: string | null
          date?: string
          id?: number
          observed_rate?: number | null
          predicted_mean?: number | null
        }
        Relationships: []
      }
      model_edge_buckets: {
        Row: {
          bucket_label: string
          created_at: string | null
          date: string
          eval_window: string
          hit_rate: number | null
          id: number
          n_bets: number | null
          roi: number | null
        }
        Insert: {
          bucket_label: string
          created_at?: string | null
          date: string
          eval_window: string
          hit_rate?: number | null
          id?: number
          n_bets?: number | null
          roi?: number | null
        }
        Update: {
          bucket_label?: string
          created_at?: string | null
          date?: string
          eval_window?: string
          hit_rate?: number | null
          id?: number
          n_bets?: number | null
          roi?: number | null
        }
        Relationships: []
      }
      model_evaluation: {
        Row: {
          average_total_diff: number | null
          average_win_prob: number | null
          avg_ml_line: number | null
          brier_ci95_high: number | null
          brier_ci95_low: number | null
          brier_score: number | null
          brier_vs_closing_ci95_high: number | null
          brier_vs_closing_ci95_low: number | null
          brier_vs_market_ci95_high: number | null
          brier_vs_market_ci95_low: number | null
          closing_games_by_source: Json | null
          closing_market_brier: number | null
          closing_market_log_loss: number | null
          closing_paired_brier: number | null
          closing_paired_games: number | null
          closing_paired_log_loss: number | null
          created_at: string | null
          date: string
          equity_end_units: number | null
          eval_window: string | null
          evaluation_started_at: string | null
          evaluation_state: string
          excluded_games: Json | null
          favorites_correct: number | null
          id: number
          interval_coverage_50: number | null
          interval_coverage_80: number | null
          interval_coverage_90: number | null
          interval_coverage_predictions: number | null
          late_forecast_bets: number | null
          late_forecast_games: number | null
          log_loss: number | null
          mae: number | null
          mape: number | null
          market_brier: number | null
          market_log_loss: number | null
          max_drawdown: number | null
          ml_accuracy: number | null
          ml_correct: number | null
          ml_predictions: number | null
          n_bets: number | null
          n_favorites: number | null
          n_run_line: number | null
          n_underdogs: number | null
          net_profit_units: number | null
          overs_correct: number | null
          overs_predictions: number | null
          overs_roi: number | null
          overs_roi_ci95_high: number | null
          overs_roi_ci95_low: number | null
          paired_brier: number | null
          paired_games: number | null
          paired_log_loss: number | null
          predictions_rewritten: boolean
          r2: number | null
          rewritten_bets: number | null
          rmse: number | null
          roi: number | null
          roi_ci95_high: number | null
          roi_ci95_low: number | null
          roi_favorites: number | null
          roi_favorites_ci95_high: number | null
          roi_favorites_ci95_low: number | null
          roi_run_line: number | null
          roi_run_line_ci95_high: number | null
          roi_run_line_ci95_low: number | null
          roi_underdogs: number | null
          roi_underdogs_ci95_high: number | null
          roi_underdogs_ci95_low: number | null
          run_line_accuracy: number | null
          run_line_bets_correct: number | null
          run_line_correct: number | null
          run_line_predictions: number | null
          scored_games: number | null
          sharpe: number | null
          sharpness: number | null
          sortino: number | null
          total_accuracy: number | null
          total_accuracy_ci95_high: number | null
          total_accuracy_ci95_low: number | null
          total_correct: number | null
          total_predictions: number | null
          total_staked_units: number | null
          totals_accuracy: number | null
          totals_correct: number | null
          totals_predictions: number | null
          underdogs_correct: number | null
          unders_correct: number | null
          unders_predictions: number | null
          unders_roi: number | null
          unders_roi_ci95_high: number | null
          unders_roi_ci95_low: number | null
        }
        Insert: {
          average_total_diff?: number | null
          average_win_prob?: number | null
          avg_ml_line?: number | null
          brier_ci95_high?: number | null
          brier_ci95_low?: number | null
          brier_score?: number | null
          brier_vs_closing_ci95_high?: number | null
          brier_vs_closing_ci95_low?: number | null
          brier_vs_market_ci95_high?: number | null
          brier_vs_market_ci95_low?: number | null
          closing_games_by_source?: Json | null
          closing_market_brier?: number | null
          closing_market_log_loss?: number | null
          closing_paired_brier?: number | null
          closing_paired_games?: number | null
          closing_paired_log_loss?: number | null
          created_at?: string | null
          date: string
          equity_end_units?: number | null
          eval_window?: string | null
          evaluation_started_at?: string | null
          evaluation_state?: string
          excluded_games?: Json | null
          favorites_correct?: number | null
          id?: number
          interval_coverage_50?: number | null
          interval_coverage_80?: number | null
          interval_coverage_90?: number | null
          interval_coverage_predictions?: number | null
          late_forecast_bets?: number | null
          late_forecast_games?: number | null
          log_loss?: number | null
          mae?: number | null
          mape?: number | null
          market_brier?: number | null
          market_log_loss?: number | null
          max_drawdown?: number | null
          ml_accuracy?: number | null
          ml_correct?: number | null
          ml_predictions?: number | null
          n_bets?: number | null
          n_favorites?: number | null
          n_run_line?: number | null
          n_underdogs?: number | null
          net_profit_units?: number | null
          overs_correct?: number | null
          overs_predictions?: number | null
          overs_roi?: number | null
          overs_roi_ci95_high?: number | null
          overs_roi_ci95_low?: number | null
          paired_brier?: number | null
          paired_games?: number | null
          paired_log_loss?: number | null
          predictions_rewritten?: boolean
          r2?: number | null
          rewritten_bets?: number | null
          rmse?: number | null
          roi?: number | null
          roi_ci95_high?: number | null
          roi_ci95_low?: number | null
          roi_favorites?: number | null
          roi_favorites_ci95_high?: number | null
          roi_favorites_ci95_low?: number | null
          roi_run_line?: number | null
          roi_run_line_ci95_high?: number | null
          roi_run_line_ci95_low?: number | null
          roi_underdogs?: number | null
          roi_underdogs_ci95_high?: number | null
          roi_underdogs_ci95_low?: number | null
          run_line_accuracy?: number | null
          run_line_bets_correct?: number | null
          run_line_correct?: number | null
          run_line_predictions?: number | null
          scored_games?: number | null
          sharpe?: number | null
          sharpness?: number | null
          sortino?: number | null
          total_accuracy?: number | null
          total_accuracy_ci95_high?: number | null
          total_accuracy_ci95_low?: number | null
          total_correct?: number | null
          total_predictions?: number | null
          total_staked_units?: number | null
          totals_accuracy?: number | null
          totals_correct?: number | null
          totals_predictions?: number | null
          underdogs_correct?: number | null
          unders_correct?: number | null
          unders_predictions?: number | null
          unders_roi?: number | null
          unders_roi_ci95_high?: number | null
          unders_roi_ci95_low?: number | null
        }
        Update: {
          average_total_diff?: number | null
          average_win_prob?: number | null
          avg_ml_line?: number | null
          brier_ci95_high?: number | null
          brier_ci95_low?: number | null
          brier_score?: number | null
          brier_vs_closing_ci95_high?: number | null
          brier_vs_closing_ci95_low?: number | null
          brier_vs_market_ci95_high?: number | null
          brier_vs_market_ci95_low?: number | null
          closing_games_by_source?: Json | null
          closing_market_brier?: number | null
          closing_market_log_loss?: number | null
          closing_paired_brier?: number | null
          closing_paired_games?: number | null
          closing_paired_log_loss?: number | null
          created_at?: string | null
          date?: string
          equity_end_units?: number | null
          eval_window?: string | null
          evaluation_started_at?: string | null
          evaluation_state?: string
          excluded_games?: Json | null
          favorites_correct?: number | null
          id?: number
          interval_coverage_50?: number | null
          interval_coverage_80?: number | null
          interval_coverage_90?: number | null
          interval_coverage_predictions?: number | null
          late_forecast_bets?: number | null
          late_forecast_games?: number | null
          log_loss?: number | null
          mae?: number | null
          mape?: number | null
          market_brier?: number | null
          market_log_loss?: number | null
          max_drawdown?: number | null
          ml_accuracy?: number | null
          ml_correct?: number | null
          ml_predictions?: number | null
          n_bets?: number | null
          n_favorites?: number | null
          n_run_line?: number | null
          n_underdogs?: number | null
          net_profit_units?: number | null
          overs_correct?: number | null
          overs_predictions?: number | null
          overs_roi?: number | null
          overs_roi_ci95_high?: number | null
          overs_roi_ci95_low?: number | null
          paired_brier?: number | null
          paired_games?: number | null
          paired_log_loss?: number | null
          predictions_rewritten?: boolean
          r2?: number | null
          rewritten_bets?: number | null
          rmse?: number | null
          roi?: number | null
          roi_ci95_high?: number | null
          roi_ci95_low?: number | null
          roi_favorites?: number | null
          roi_favorites_ci95_high?: number | null
          roi_favorites_ci95_low?: number | null
          roi_run_line?: number | null
          roi_run_line_ci95_high?: number | null
          roi_run_line_ci95_low?: number | null
          roi_underdogs?: number | null
          roi_underdogs_ci95_high?: number | null
          roi_underdogs_ci95_low?: number | null
          run_line_accuracy?: number | null
          run_line_bets_correct?: number | null
          run_line_correct?: number | null
          run_line_predictions?: number | null
          scored_games?: number | null
          sharpe?: number | null
          sharpness?: number | null
          sortino?: number | null
          total_accuracy?: number | null
          total_accuracy_ci95_high?: number | null
          total_accuracy_ci95_low?: number | null
          total_correct?: number | null
          total_predictions?: number | null
          total_staked_units?: number | null
          totals_accuracy?: number | null
          totals_correct?: number | null
          totals_predictions?: number | null
          underdogs_correct?: number | null
          unders_correct?: number | null
          unders_predictions?: number | null
          unders_roi?: number | null
          unders_roi_ci95_high?: number | null
          unders_roi_ci95_low?: number | null
        }
        Relationships: []
      }
      model_feature_importance: {
        Row: {
          created_at: string | null
          date: string
          feature: string
          id: number
          importance: number | null
        }
        Insert: {
          created_at?: string | null
          date: string
          feature: string
          id?: number
          importance?: number | null
        }
        Update: {
          created_at?: string | null
          date?: string
          feature?: string
          id?: number
          importance?: number | null
        }
        Relationships: []
      }
      model_outputs: {
        Row: {
          created_at: string | null
          date: string | null
          ev_flag: string | null
          expected_runs: number | null
          expected_runs_p10: number | null
          expected_runs_p50: number | null
          expected_runs_p90: number | null
          game_pk: number
          high_variance_flag: string | null
          kelly_full_ml: number | null
          kelly_full_rl: number | null
          kelly_full_total: number | null
          kelly_quarter_ml: number | null
          kelly_quarter_rl: number | null
          kelly_quarter_total: number | null
          lineup_hash: string | null
          lineup_source: string | null
          lineups_locked: boolean | null
          ml_confidence: number | null
          moneyline: number | null
          our_odds: number | null
          our_total: number | null
          p_cover: number | null
          p_over: number | null
          p_under: number | null
          posterior_age_days: number | null
          prediction_context: Json | null
          prediction_updated_at: string | null
          run_line_confidence: number | null
          run_line_ev_flag: string | null
          runs_hist: Json | null
          spread: number | null
          spread_odds: number | null
          start_time: string | null
          starter: string | null
          team: string
          total: number | null
          total_diff: number | null
          total_over_odds: number | null
          total_p10: number | null
          total_p50: number | null
          total_p90: number | null
          total_play: string | null
          total_under_odds: number | null
          updated_at: string | null
          win_prob: number | null
          win_prob_p10: number | null
          win_prob_p90: number | null
        }
        Insert: {
          created_at?: string | null
          date?: string | null
          ev_flag?: string | null
          expected_runs?: number | null
          expected_runs_p10?: number | null
          expected_runs_p50?: number | null
          expected_runs_p90?: number | null
          game_pk: number
          high_variance_flag?: string | null
          kelly_full_ml?: number | null
          kelly_full_rl?: number | null
          kelly_full_total?: number | null
          kelly_quarter_ml?: number | null
          kelly_quarter_rl?: number | null
          kelly_quarter_total?: number | null
          lineup_hash?: string | null
          lineup_source?: string | null
          lineups_locked?: boolean | null
          ml_confidence?: number | null
          moneyline?: number | null
          our_odds?: number | null
          our_total?: number | null
          p_cover?: number | null
          p_over?: number | null
          p_under?: number | null
          posterior_age_days?: number | null
          prediction_context?: Json | null
          prediction_updated_at?: string | null
          run_line_confidence?: number | null
          run_line_ev_flag?: string | null
          runs_hist?: Json | null
          spread?: number | null
          spread_odds?: number | null
          start_time?: string | null
          starter?: string | null
          team: string
          total?: number | null
          total_diff?: number | null
          total_over_odds?: number | null
          total_p10?: number | null
          total_p50?: number | null
          total_p90?: number | null
          total_play?: string | null
          total_under_odds?: number | null
          updated_at?: string | null
          win_prob?: number | null
          win_prob_p10?: number | null
          win_prob_p90?: number | null
        }
        Update: {
          created_at?: string | null
          date?: string | null
          ev_flag?: string | null
          expected_runs?: number | null
          expected_runs_p10?: number | null
          expected_runs_p50?: number | null
          expected_runs_p90?: number | null
          game_pk?: number
          high_variance_flag?: string | null
          kelly_full_ml?: number | null
          kelly_full_rl?: number | null
          kelly_full_total?: number | null
          kelly_quarter_ml?: number | null
          kelly_quarter_rl?: number | null
          kelly_quarter_total?: number | null
          lineup_hash?: string | null
          lineup_source?: string | null
          lineups_locked?: boolean | null
          ml_confidence?: number | null
          moneyline?: number | null
          our_odds?: number | null
          our_total?: number | null
          p_cover?: number | null
          p_over?: number | null
          p_under?: number | null
          posterior_age_days?: number | null
          prediction_context?: Json | null
          prediction_updated_at?: string | null
          run_line_confidence?: number | null
          run_line_ev_flag?: string | null
          runs_hist?: Json | null
          spread?: number | null
          spread_odds?: number | null
          start_time?: string | null
          starter?: string | null
          team?: string
          total?: number | null
          total_diff?: number | null
          total_over_odds?: number | null
          total_p10?: number | null
          total_p50?: number | null
          total_p90?: number | null
          total_play?: string | null
          total_under_odds?: number | null
          updated_at?: string | null
          win_prob?: number | null
          win_prob_p10?: number | null
          win_prob_p90?: number | null
        }
        Relationships: []
      }
      model_outputs_season: {
        Row: {
          created_at: string | null
          date: string | null
          ev_flag: string | null
          expected_runs: number | null
          expected_runs_p10: number | null
          expected_runs_p50: number | null
          expected_runs_p90: number | null
          game_pk: number | null
          high_variance_flag: string | null
          kelly_full_ml: number | null
          kelly_full_rl: number | null
          kelly_full_total: number | null
          kelly_quarter_ml: number | null
          kelly_quarter_rl: number | null
          kelly_quarter_total: number | null
          lineup_hash: string | null
          lineup_source: string | null
          lineups_locked: boolean | null
          ml_confidence: number | null
          moneyline: number | null
          our_odds: number | null
          our_total: number | null
          p_cover: number | null
          p_over: number | null
          p_under: number | null
          posterior_age_days: number | null
          prediction_context: Json | null
          prediction_updated_at: string | null
          run_line_confidence: number | null
          run_line_ev_flag: string | null
          runs_hist: Json | null
          spread: number | null
          spread_odds: number | null
          start_time: string | null
          starter: string | null
          team: string | null
          total: number | null
          total_diff: number | null
          total_over_odds: number | null
          total_p10: number | null
          total_p50: number | null
          total_p90: number | null
          total_play: string | null
          total_under_odds: number | null
          updated_at: string | null
          win_prob: number | null
          win_prob_p10: number | null
          win_prob_p90: number | null
        }
        Insert: {
          created_at?: string | null
          date?: string | null
          ev_flag?: string | null
          expected_runs?: number | null
          expected_runs_p10?: number | null
          expected_runs_p50?: number | null
          expected_runs_p90?: number | null
          game_pk?: number | null
          high_variance_flag?: string | null
          kelly_full_ml?: number | null
          kelly_full_rl?: number | null
          kelly_full_total?: number | null
          kelly_quarter_ml?: number | null
          kelly_quarter_rl?: number | null
          kelly_quarter_total?: number | null
          lineup_hash?: string | null
          lineup_source?: string | null
          lineups_locked?: boolean | null
          ml_confidence?: number | null
          moneyline?: number | null
          our_odds?: number | null
          our_total?: number | null
          p_cover?: number | null
          p_over?: number | null
          p_under?: number | null
          posterior_age_days?: number | null
          prediction_context?: Json | null
          prediction_updated_at?: string | null
          run_line_confidence?: number | null
          run_line_ev_flag?: string | null
          runs_hist?: Json | null
          spread?: number | null
          spread_odds?: number | null
          start_time?: string | null
          starter?: string | null
          team?: string | null
          total?: number | null
          total_diff?: number | null
          total_over_odds?: number | null
          total_p10?: number | null
          total_p50?: number | null
          total_p90?: number | null
          total_play?: string | null
          total_under_odds?: number | null
          updated_at?: string | null
          win_prob?: number | null
          win_prob_p10?: number | null
          win_prob_p90?: number | null
        }
        Update: {
          created_at?: string | null
          date?: string | null
          ev_flag?: string | null
          expected_runs?: number | null
          expected_runs_p10?: number | null
          expected_runs_p50?: number | null
          expected_runs_p90?: number | null
          game_pk?: number | null
          high_variance_flag?: string | null
          kelly_full_ml?: number | null
          kelly_full_rl?: number | null
          kelly_full_total?: number | null
          kelly_quarter_ml?: number | null
          kelly_quarter_rl?: number | null
          kelly_quarter_total?: number | null
          lineup_hash?: string | null
          lineup_source?: string | null
          lineups_locked?: boolean | null
          ml_confidence?: number | null
          moneyline?: number | null
          our_odds?: number | null
          our_total?: number | null
          p_cover?: number | null
          p_over?: number | null
          p_under?: number | null
          posterior_age_days?: number | null
          prediction_context?: Json | null
          prediction_updated_at?: string | null
          run_line_confidence?: number | null
          run_line_ev_flag?: string | null
          runs_hist?: Json | null
          spread?: number | null
          spread_odds?: number | null
          start_time?: string | null
          starter?: string | null
          team?: string | null
          total?: number | null
          total_diff?: number | null
          total_over_odds?: number | null
          total_p10?: number | null
          total_p50?: number | null
          total_p90?: number | null
          total_play?: string | null
          total_under_odds?: number | null
          updated_at?: string | null
          win_prob?: number | null
          win_prob_p10?: number | null
          win_prob_p90?: number | null
        }
        Relationships: []
      }
      model_outputs_season_v1_archive: {
        Row: {
          created_at: string | null
          date: string | null
          ev_flag: string | null
          expected_runs: number | null
          game_pk: number | null
          high_variance_flag: string | null
          kelly_full_ml: number | null
          kelly_full_rl: number | null
          kelly_full_total: number | null
          kelly_quarter_ml: number | null
          kelly_quarter_rl: number | null
          kelly_quarter_total: number | null
          ml_confidence: number | null
          moneyline: number | null
          our_odds: number | null
          our_total: number | null
          p_cover: number | null
          p_over: number | null
          p_under: number | null
          run_line_confidence: number | null
          run_line_ev_flag: string | null
          spread: number | null
          spread_odds: number | null
          starter: string | null
          team: string | null
          total: number | null
          total_diff: number | null
          total_over_odds: number | null
          total_play: string | null
          total_under_odds: number | null
          updated_at: string | null
          win_prob: number | null
        }
        Insert: {
          created_at?: string | null
          date?: string | null
          ev_flag?: string | null
          expected_runs?: number | null
          game_pk?: number | null
          high_variance_flag?: string | null
          kelly_full_ml?: number | null
          kelly_full_rl?: number | null
          kelly_full_total?: number | null
          kelly_quarter_ml?: number | null
          kelly_quarter_rl?: number | null
          kelly_quarter_total?: number | null
          ml_confidence?: number | null
          moneyline?: number | null
          our_odds?: number | null
          our_total?: number | null
          p_cover?: number | null
          p_over?: number | null
          p_under?: number | null
          run_line_confidence?: number | null
          run_line_ev_flag?: string | null
          spread?: number | null
          spread_odds?: number | null
          starter?: string | null
          team?: string | null
          total?: number | null
          total_diff?: number | null
          total_over_odds?: number | null
          total_play?: string | null
          total_under_odds?: number | null
          updated_at?: string | null
          win_prob?: number | null
        }
        Update: {
          created_at?: string | null
          date?: string | null
          ev_flag?: string | null
          expected_runs?: number | null
          game_pk?: number | null
          high_variance_flag?: string | null
          kelly_full_ml?: number | null
          kelly_full_rl?: number | null
          kelly_full_total?: number | null
          kelly_quarter_ml?: number | null
          kelly_quarter_rl?: number | null
          kelly_quarter_total?: number | null
          ml_confidence?: number | null
          moneyline?: number | null
          our_odds?: number | null
          our_total?: number | null
          p_cover?: number | null
          p_over?: number | null
          p_under?: number | null
          run_line_confidence?: number | null
          run_line_ev_flag?: string | null
          spread?: number | null
          spread_odds?: number | null
          starter?: string | null
          team?: string | null
          total?: number | null
          total_diff?: number | null
          total_over_odds?: number | null
          total_play?: string | null
          total_under_odds?: number | null
          updated_at?: string | null
          win_prob?: number | null
        }
        Relationships: []
      }
      model_outputs_v1_archive: {
        Row: {
          date: string | null
          ev_flag: string | null
          expected_runs: number | null
          game_pk: number | null
          high_variance_flag: string | null
          is_home: number | null
          kelly_full_ml: number | null
          kelly_full_rl: number | null
          kelly_full_total: number | null
          kelly_quarter_ml: number | null
          kelly_quarter_rl: number | null
          kelly_quarter_total: number | null
          ml_confidence: number | null
          moneyline: number | null
          our_odds: number | null
          our_total: number | null
          p_cover: number | null
          p_over: number | null
          p_under: number | null
          run_line_confidence: number | null
          run_line_ev_flag: string | null
          spread: number | null
          spread_odds: number | null
          starter: string | null
          team: string | null
          total: number | null
          total_diff: number | null
          total_over_odds: number | null
          total_play: string | null
          total_under_odds: number | null
          win_prob: number | null
        }
        Insert: {
          date?: string | null
          ev_flag?: string | null
          expected_runs?: number | null
          game_pk?: number | null
          high_variance_flag?: string | null
          is_home?: number | null
          kelly_full_ml?: number | null
          kelly_full_rl?: number | null
          kelly_full_total?: number | null
          kelly_quarter_ml?: number | null
          kelly_quarter_rl?: number | null
          kelly_quarter_total?: number | null
          ml_confidence?: number | null
          moneyline?: number | null
          our_odds?: number | null
          our_total?: number | null
          p_cover?: number | null
          p_over?: number | null
          p_under?: number | null
          run_line_confidence?: number | null
          run_line_ev_flag?: string | null
          spread?: number | null
          spread_odds?: number | null
          starter?: string | null
          team?: string | null
          total?: number | null
          total_diff?: number | null
          total_over_odds?: number | null
          total_play?: string | null
          total_under_odds?: number | null
          win_prob?: number | null
        }
        Update: {
          date?: string | null
          ev_flag?: string | null
          expected_runs?: number | null
          game_pk?: number | null
          high_variance_flag?: string | null
          is_home?: number | null
          kelly_full_ml?: number | null
          kelly_full_rl?: number | null
          kelly_full_total?: number | null
          kelly_quarter_ml?: number | null
          kelly_quarter_rl?: number | null
          kelly_quarter_total?: number | null
          ml_confidence?: number | null
          moneyline?: number | null
          our_odds?: number | null
          our_total?: number | null
          p_cover?: number | null
          p_over?: number | null
          p_under?: number | null
          run_line_confidence?: number | null
          run_line_ev_flag?: string | null
          spread?: number | null
          spread_odds?: number | null
          starter?: string | null
          team?: string | null
          total?: number | null
          total_diff?: number | null
          total_over_odds?: number | null
          total_play?: string | null
          total_under_odds?: number | null
          win_prob?: number | null
        }
        Relationships: []
      }
      odds: {
        Row: {
          book: string
          game_pk: number | null
          id: number
          moneyline: number | null
          scraped_at: string | null
          spread: number | null
          spread_odds: number | null
          team: string
          total: number | null
          total_over_odds: number | null
          total_under_odds: number | null
        }
        Insert: {
          book: string
          game_pk?: number | null
          id?: number
          moneyline?: number | null
          scraped_at?: string | null
          spread?: number | null
          spread_odds?: number | null
          team: string
          total?: number | null
          total_over_odds?: number | null
          total_under_odds?: number | null
        }
        Update: {
          book?: string
          game_pk?: number | null
          id?: number
          moneyline?: number | null
          scraped_at?: string | null
          spread?: number | null
          spread_odds?: number | null
          team?: string
          total?: number | null
          total_over_odds?: number | null
          total_under_odds?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "odds_game_pk_fkey"
            columns: ["game_pk"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["game_pk"]
          },
        ]
      }
      odds_quotes: {
        Row: {
          book: string
          game_pk: number
          moneyline: number | null
          scraped_at: string
          spread: number | null
          spread_odds: number | null
          team: string
          total: number | null
          total_over_odds: number | null
          total_under_odds: number | null
        }
        Insert: {
          book: string
          game_pk: number
          moneyline?: number | null
          scraped_at: string
          spread?: number | null
          spread_odds?: number | null
          team: string
          total?: number | null
          total_over_odds?: number | null
          total_under_odds?: number | null
        }
        Update: {
          book?: string
          game_pk?: number
          moneyline?: number | null
          scraped_at?: string
          spread?: number | null
          spread_odds?: number | null
          team?: string
          total?: number | null
          total_over_odds?: number | null
          total_under_odds?: number | null
        }
        Relationships: []
      }
      park_factors: {
        Row: {
          park_factor: number
          season: number
          team: string
          venue: string
        }
        Insert: {
          park_factor?: number
          season?: number
          team: string
          venue: string
        }
        Update: {
          park_factor?: number
          season?: number
          team?: string
          venue?: string
        }
        Relationships: []
      }
      pitch_type_values: {
        Row: {
          pitch_type: string
          pitches: number
          player_id: number
          runs: number
          season: number
          updated_at: string
          usage: number
        }
        Insert: {
          pitch_type: string
          pitches: number
          player_id: number
          runs: number
          season: number
          updated_at?: string
          usage: number
        }
        Update: {
          pitch_type?: string
          pitches?: number
          player_id?: number
          runs?: number
          season?: number
          updated_at?: string
          usage?: number
        }
        Relationships: [
          {
            foreignKeyName: "pitch_type_values_player_id_season_fkey"
            columns: ["player_id", "season"]
            isOneToOne: false
            referencedRelation: "pitch_values"
            referencedColumns: ["player_id", "season"]
          },
        ]
      }
      pitch_value_study: {
        Row: {
          model_version: string
          payload: Json
          season: number
          updated_at: string
        }
        Insert: {
          model_version: string
          payload: Json
          season: number
          updated_at?: string
        }
        Update: {
          model_version?: string
          payload?: Json
          season?: number
          updated_at?: string
        }
        Relationships: []
      }
      pitch_values: {
        Row: {
          context_runs: number
          pitches: number
          player_id: number
          player_name: string
          raw_runs: number
          runs: number
          season: number
          team: string
          updated_at: string
        }
        Insert: {
          context_runs: number
          pitches: number
          player_id: number
          player_name: string
          raw_runs: number
          runs: number
          season: number
          team: string
          updated_at?: string
        }
        Update: {
          context_runs?: number
          pitches?: number
          player_id?: number
          player_name?: string
          raw_runs?: number
          runs?: number
          season?: number
          team?: string
          updated_at?: string
        }
        Relationships: []
      }
      pitcher_stats: {
        Row: {
          avg_ip_per_start: number | null
          bb_9: number | null
          era: number | null
          fip: number | null
          hr_9: number | null
          id: number
          ip: number | null
          k_9: number | null
          pitcher_id: number | null
          pitcher_name: string
          role: string
          season: number
          siera: number | null
          team: string
          whip: number | null
          xfip: number | null
        }
        Insert: {
          avg_ip_per_start?: number | null
          bb_9?: number | null
          era?: number | null
          fip?: number | null
          hr_9?: number | null
          id?: number
          ip?: number | null
          k_9?: number | null
          pitcher_id?: number | null
          pitcher_name: string
          role?: string
          season?: number
          siera?: number | null
          team: string
          whip?: number | null
          xfip?: number | null
        }
        Update: {
          avg_ip_per_start?: number | null
          bb_9?: number | null
          era?: number | null
          fip?: number | null
          hr_9?: number | null
          id?: number
          ip?: number | null
          k_9?: number | null
          pitcher_id?: number | null
          pitcher_name?: string
          role?: string
          season?: number
          siera?: number | null
          team?: string
          whip?: number | null
          xfip?: number | null
        }
        Relationships: []
      }
      pitcher_workload: {
        Row: {
          game_date: string
          outs: number
          pitcher_id: number
          role: string
          team: string
          updated_at: string
        }
        Insert: {
          game_date: string
          outs: number
          pitcher_id: number
          role: string
          team: string
          updated_at?: string
        }
        Update: {
          game_date?: string
          outs?: number
          pitcher_id?: number
          role?: string
          team?: string
          updated_at?: string
        }
        Relationships: []
      }
      player_contracts: {
        Row: {
          contract_start: number | null
          contract_total_musd: number | null
          contract_years: number | null
          declined_to: string | null
          fa_year: number | null
          fetched_at: string
          how_acquired: string | null
          option_kind: string | null
          option_musd: number | null
          player_id: number
          player_name: string | null
          salary_kind: string
          salary_musd: number | null
          season: number
          service_time: number | null
          source_url: string | null
          team: string | null
          updated_at: string
        }
        Insert: {
          contract_start?: number | null
          contract_total_musd?: number | null
          contract_years?: number | null
          declined_to?: string | null
          fa_year?: number | null
          fetched_at: string
          how_acquired?: string | null
          option_kind?: string | null
          option_musd?: number | null
          player_id: number
          player_name?: string | null
          salary_kind: string
          salary_musd?: number | null
          season: number
          service_time?: number | null
          source_url?: string | null
          team?: string | null
          updated_at?: string
        }
        Update: {
          contract_start?: number | null
          contract_total_musd?: number | null
          contract_years?: number | null
          declined_to?: string | null
          fa_year?: number | null
          fetched_at?: string
          how_acquired?: string | null
          option_kind?: string | null
          option_musd?: number | null
          player_id?: number
          player_name?: string | null
          salary_kind?: string
          salary_musd?: number | null
          season?: number
          service_time?: number | null
          source_url?: string | null
          team?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      player_details: {
        Row: {
          outlook: Json
          player_id: number
          tip: Json
          updated_at: string
        }
        Insert: {
          outlook?: Json
          player_id: number
          tip?: Json
          updated_at?: string
        }
        Update: {
          outlook?: Json
          player_id?: number
          tip?: Json
          updated_at?: string
        }
        Relationships: []
      }
      player_espn_ids: {
        Row: {
          espn_id: number
          player_id: number
          updated_at: string
        }
        Insert: {
          espn_id: number
          player_id: number
          updated_at?: string
        }
        Update: {
          espn_id?: number
          player_id?: number
          updated_at?: string
        }
        Relationships: []
      }
      player_season_stats: {
        Row: {
          levels: string | null
          player_id: number
          pool: string
          season: number
          stats: number[]
          updated_at: string
        }
        Insert: {
          levels?: string | null
          player_id: number
          pool: string
          season: number
          stats: number[]
          updated_at?: string
        }
        Update: {
          levels?: string | null
          player_id?: number
          pool?: string
          season?: number
          stats?: number[]
          updated_at?: string
        }
        Relationships: []
      }
      player_traits: {
        Row: {
          as_of: string
          grade: number | null
          grade_high: number | null
          grade_low: number | null
          in_grade: boolean
          inputs: Json
          kind: string
          model_version: string
          panel: string
          percentile: number | null
          player_id: number
          sample: number
          trait: string
          updated_at: string
          value: number | null
        }
        Insert: {
          as_of: string
          grade?: number | null
          grade_high?: number | null
          grade_low?: number | null
          in_grade: boolean
          inputs?: Json
          kind: string
          model_version: string
          panel: string
          percentile?: number | null
          player_id: number
          sample?: number
          trait: string
          updated_at?: string
          value?: number | null
        }
        Update: {
          as_of?: string
          grade?: number | null
          grade_high?: number | null
          grade_low?: number | null
          in_grade?: boolean
          inputs?: Json
          kind?: string
          model_version?: string
          panel?: string
          percentile?: number | null
          player_id?: number
          sample?: number
          trait?: string
          updated_at?: string
          value?: number | null
        }
        Relationships: []
      }
      player_value_models: {
        Row: {
          fitted_at: string
          last_dev_season: number
          model_version: string
          payload: Json
          updated_at: string
        }
        Insert: {
          fitted_at: string
          last_dev_season: number
          model_version: string
          payload: Json
          updated_at?: string
        }
        Update: {
          fitted_at?: string
          last_dev_season?: number
          model_version?: string
          payload?: Json
          updated_at?: string
        }
        Relationships: []
      }
      player_values: {
        Row: {
          age: number | null
          as_of: string
          bats: string | null
          contract_status: string
          control_years: number
          fa_year: number | null
          form: number | null
          grade: number | null
          grade_high: number | null
          grade_low: number | null
          grade_percentile: number | null
          grade_reason: string | null
          headshot_url: string | null
          impact_runs: number | null
          impact_war: number | null
          level: string
          market_value_musd: number | null
          model_fitted_at: string | null
          model_version: string
          owed_through_control_musd: number | null
          player_id: number
          player_name: string | null
          playing_time: number | null
          position_group: string
          projected_war: number | null
          salary_current_musd: number | null
          season: number
          secondary_positions: string[]
          service_time: number | null
          status: string
          team: string | null
          team_id: number | null
          throws: string | null
          trade_value_high: number | null
          trade_value_low: number | null
          trade_value_musd: number | null
          updated_at: string
        }
        Insert: {
          age?: number | null
          as_of: string
          bats?: string | null
          contract_status: string
          control_years?: number
          fa_year?: number | null
          form?: number | null
          grade?: number | null
          grade_high?: number | null
          grade_low?: number | null
          grade_percentile?: number | null
          grade_reason?: string | null
          headshot_url?: string | null
          impact_runs?: number | null
          impact_war?: number | null
          level?: string
          market_value_musd?: number | null
          model_fitted_at?: string | null
          model_version: string
          owed_through_control_musd?: number | null
          player_id: number
          player_name?: string | null
          playing_time?: number | null
          position_group: string
          projected_war?: number | null
          salary_current_musd?: number | null
          season: number
          secondary_positions?: string[]
          service_time?: number | null
          status: string
          team?: string | null
          team_id?: number | null
          throws?: string | null
          trade_value_high?: number | null
          trade_value_low?: number | null
          trade_value_musd?: number | null
          updated_at?: string
        }
        Update: {
          age?: number | null
          as_of?: string
          bats?: string | null
          contract_status?: string
          control_years?: number
          fa_year?: number | null
          form?: number | null
          grade?: number | null
          grade_high?: number | null
          grade_low?: number | null
          grade_percentile?: number | null
          grade_reason?: string | null
          headshot_url?: string | null
          impact_runs?: number | null
          impact_war?: number | null
          level?: string
          market_value_musd?: number | null
          model_fitted_at?: string | null
          model_version?: string
          owed_through_control_musd?: number | null
          player_id?: number
          player_name?: string | null
          playing_time?: number | null
          position_group?: string
          projected_war?: number | null
          salary_current_musd?: number | null
          season?: number
          secondary_positions?: string[]
          service_time?: number | null
          status?: string
          team?: string | null
          team_id?: number | null
          throws?: string | null
          trade_value_high?: number | null
          trade_value_low?: number | null
          trade_value_musd?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      playoff_forecasts: {
        Row: {
          generated_at: string
          payload: Json
          season: number
          stage: string
        }
        Insert: {
          generated_at: string
          payload: Json
          season: number
          stage: string
        }
        Update: {
          generated_at?: string
          payload?: Json
          season?: number
          stage?: string
        }
        Relationships: []
      }
      posterior_sigmas: {
        Row: {
          mean: number
          p10: number | null
          p90: number | null
          refit_date: string
          sigma_name: string
        }
        Insert: {
          mean: number
          p10?: number | null
          p90?: number | null
          refit_date: string
          sigma_name: string
        }
        Update: {
          mean?: number
          p10?: number | null
          p90?: number | null
          refit_date?: string
          sigma_name?: string
        }
        Relationships: []
      }
      probable_starters: {
        Row: {
          game_pk: number | null
          handedness: string | null
          id: number
          is_home: boolean
          pitcher_id: number | null
          pitcher_name: string
          team: string
        }
        Insert: {
          game_pk?: number | null
          handedness?: string | null
          id?: number
          is_home: boolean
          pitcher_id?: number | null
          pitcher_name: string
          team: string
        }
        Update: {
          game_pk?: number | null
          handedness?: string | null
          id?: number
          is_home?: boolean
          pitcher_id?: number | null
          pitcher_name?: string
          team?: string
        }
        Relationships: [
          {
            foreignKeyName: "probable_starters_game_pk_fkey"
            columns: ["game_pk"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["game_pk"]
          },
        ]
      }
      prospect_models: {
        Row: {
          fitted_at: string
          last_dev_season: number
          model_version: string
          payload: Json
          updated_at: string
        }
        Insert: {
          fitted_at: string
          last_dev_season: number
          model_version: string
          payload: Json
          updated_at?: string
        }
        Update: {
          fitted_at?: string
          last_dev_season?: number
          model_version?: string
          payload?: Json
          updated_at?: string
        }
        Relationships: []
      }
      prospect_values: {
        Row: {
          acquired: string | null
          age: number | null
          as_of: string
          base_model_validated: boolean | null
          bats: string | null
          command_grade: number | null
          draft_pick: number | null
          draft_round: string | null
          draft_year: number | null
          eta_season: number | null
          expected_control_war: number | null
          form: number | null
          grade_gate: string | null
          grade_reason: string | null
          headshot_url: string | null
          level: string | null
          market_value_musd: number | null
          mlb_ab_or_ip: number | null
          model_version: string
          on_40_man: boolean
          org: string | null
          org_id: number | null
          p_mlb: number | null
          p_regular: number | null
          peak_grade: number | null
          peak_grade_high: number | null
          peak_grade_low: number | null
          peak_grade_percentile: number | null
          peak_war: number | null
          pitch_mix: number[] | null
          player_id: number
          player_name: string | null
          position_group: string
          risk: string | null
          sample: number | null
          season: number
          season_sample: number | null
          service_days: number | null
          signing_bonus_musd: number | null
          stuff_level: number | null
          stuff_pitches: number | null
          team: string | null
          team_id: number | null
          throws: string | null
          tip: Json
          tracked_share: number | null
          trade_value_high: number | null
          trade_value_low: number | null
          trade_value_musd: number | null
          trait_grades: number[]
          trait_pcts: number[]
          updated_at: string
        }
        Insert: {
          acquired?: string | null
          age?: number | null
          as_of: string
          base_model_validated?: boolean | null
          bats?: string | null
          command_grade?: number | null
          draft_pick?: number | null
          draft_round?: string | null
          draft_year?: number | null
          eta_season?: number | null
          expected_control_war?: number | null
          form?: number | null
          grade_gate?: string | null
          grade_reason?: string | null
          headshot_url?: string | null
          level?: string | null
          market_value_musd?: number | null
          mlb_ab_or_ip?: number | null
          model_version: string
          on_40_man?: boolean
          org?: string | null
          org_id?: number | null
          p_mlb?: number | null
          p_regular?: number | null
          peak_grade?: number | null
          peak_grade_high?: number | null
          peak_grade_low?: number | null
          peak_grade_percentile?: number | null
          peak_war?: number | null
          pitch_mix?: number[] | null
          player_id: number
          player_name?: string | null
          position_group: string
          risk?: string | null
          sample?: number | null
          season: number
          season_sample?: number | null
          service_days?: number | null
          signing_bonus_musd?: number | null
          stuff_level?: number | null
          stuff_pitches?: number | null
          team?: string | null
          team_id?: number | null
          throws?: string | null
          tip?: Json
          tracked_share?: number | null
          trade_value_high?: number | null
          trade_value_low?: number | null
          trade_value_musd?: number | null
          trait_grades?: number[]
          trait_pcts?: number[]
          updated_at?: string
        }
        Update: {
          acquired?: string | null
          age?: number | null
          as_of?: string
          base_model_validated?: boolean | null
          bats?: string | null
          command_grade?: number | null
          draft_pick?: number | null
          draft_round?: string | null
          draft_year?: number | null
          eta_season?: number | null
          expected_control_war?: number | null
          form?: number | null
          grade_gate?: string | null
          grade_reason?: string | null
          headshot_url?: string | null
          level?: string | null
          market_value_musd?: number | null
          mlb_ab_or_ip?: number | null
          model_version?: string
          on_40_man?: boolean
          org?: string | null
          org_id?: number | null
          p_mlb?: number | null
          p_regular?: number | null
          peak_grade?: number | null
          peak_grade_high?: number | null
          peak_grade_low?: number | null
          peak_grade_percentile?: number | null
          peak_war?: number | null
          pitch_mix?: number[] | null
          player_id?: number
          player_name?: string | null
          position_group?: string
          risk?: string | null
          sample?: number | null
          season?: number
          season_sample?: number | null
          service_days?: number | null
          signing_bonus_musd?: number | null
          stuff_level?: number | null
          stuff_pitches?: number | null
          team?: string | null
          team_id?: number | null
          throws?: string | null
          tip?: Json
          tracked_share?: number | null
          trade_value_high?: number | null
          trade_value_low?: number | null
          trade_value_musd?: number | null
          trait_grades?: number[]
          trait_pcts?: number[]
          updated_at?: string
        }
        Relationships: []
      }
      rewritten_forecast_days: {
        Row: {
          date: string
          note: string
          recorded_at: string
        }
        Insert: {
          date: string
          note: string
          recorded_at?: string
        }
        Update: {
          date?: string
          note?: string
          recorded_at?: string
        }
        Relationships: []
      }
      team_batting: {
        Row: {
          babip: number | null
          bb_pct: number | null
          id: number
          iso: number | null
          k_pct: number | null
          obp: number | null
          ops: number | null
          pa: number | null
          season: number
          slg: number | null
          split: string
          team: string
          woba: number | null
          wrc_plus: number | null
        }
        Insert: {
          babip?: number | null
          bb_pct?: number | null
          id?: number
          iso?: number | null
          k_pct?: number | null
          obp?: number | null
          ops?: number | null
          pa?: number | null
          season?: number
          slg?: number | null
          split: string
          team: string
          woba?: number | null
          wrc_plus?: number | null
        }
        Update: {
          babip?: number | null
          bb_pct?: number | null
          id?: number
          iso?: number | null
          k_pct?: number | null
          obp?: number | null
          ops?: number | null
          pa?: number | null
          season?: number
          slg?: number | null
          split?: string
          team?: string
          woba?: number | null
          wrc_plus?: number | null
        }
        Relationships: []
      }
      weather: {
        Row: {
          condition: string | null
          game_pk: number
          is_dome: boolean
          temp_f: number | null
          updated_at: string
          wind_dir_enum: string | null
          wind_dir_raw: string | null
          wind_out_component: number | null
          wind_speed_mph: number | null
        }
        Insert: {
          condition?: string | null
          game_pk: number
          is_dome?: boolean
          temp_f?: number | null
          updated_at?: string
          wind_dir_enum?: string | null
          wind_dir_raw?: string | null
          wind_out_component?: number | null
          wind_speed_mph?: number | null
        }
        Update: {
          condition?: string | null
          game_pk?: number
          is_dome?: boolean
          temp_f?: number | null
          updated_at?: string
          wind_dir_enum?: string | null
          wind_dir_raw?: string | null
          wind_out_component?: number | null
          wind_speed_mph?: number | null
        }
        Relationships: []
      }
      xwar: {
        Row: {
          balls: number | null
          balls_allowed: number | null
          earned_gap_runs: number | null
          earned_home_runs: number | null
          expected_home_runs: number | null
          expected_woba_contact: number | null
          home_run_gap: number | null
          home_runs_allowed: number | null
          player_id: number
          player_name: string
          realized_gap_runs: number | null
          season: number
          team: string
          updated_at: string
          war: number
          woba_contact: number | null
          xwar: number
        }
        Insert: {
          balls?: number | null
          balls_allowed?: number | null
          earned_gap_runs?: number | null
          earned_home_runs?: number | null
          expected_home_runs?: number | null
          expected_woba_contact?: number | null
          home_run_gap?: number | null
          home_runs_allowed?: number | null
          player_id: number
          player_name: string
          realized_gap_runs?: number | null
          season: number
          team: string
          updated_at?: string
          war: number
          woba_contact?: number | null
          xwar: number
        }
        Update: {
          balls?: number | null
          balls_allowed?: number | null
          earned_gap_runs?: number | null
          earned_home_runs?: number | null
          expected_home_runs?: number | null
          expected_woba_contact?: number | null
          home_run_gap?: number | null
          home_runs_allowed?: number | null
          player_id?: number
          player_name?: string
          realized_gap_runs?: number | null
          season?: number
          team?: string
          updated_at?: string
          war?: number
          woba_contact?: number | null
          xwar?: number
        }
        Relationships: []
      }
      xwar_study: {
        Row: {
          model_version: string
          payload: Json
          season: number
          updated_at: string
        }
        Insert: {
          model_version: string
          payload: Json
          season: number
          updated_at?: string
        }
        Update: {
          model_version?: string
          payload?: Json
          season?: number
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      bet_ledger_agg_v: {
        Row: {
          american_odds: number | null
          bet_type: string | null
          date: string | null
          decimal_odds: number | null
          edge: number | null
          game_pk: number | null
          ml_side: string | null
          payout: number | null
          push: boolean | null
          stake: number | null
          team: string | null
          totals_side: string | null
          won: boolean | null
        }
        Relationships: []
      }
      bet_ledger_v: {
        Row: {
          american_odds: number | null
          bet_type: string | null
          date: string | null
          decimal_odds: number | null
          edge: number | null
          forecast_at: string | null
          game_pk: number | null
          model_version: string | null
          payout: number | null
          push: boolean | null
          rewritten: boolean | null
          stake: number | null
          start_time: string | null
          team: string | null
          totals_side: string | null
          won: boolean | null
          written_after_start: boolean | null
        }
        Relationships: []
      }
      farm_systems: {
        Row: {
          as_of: string | null
          best_headshot_url: string | null
          best_peak_grade: number | null
          best_player_id: number | null
          best_player_name: string | null
          best_position_group: string | null
          best_value_musd: number | null
          farm_rank: number | null
          grade_50_plus: number | null
          org: string | null
          org_id: number | null
          prospects: number | null
          season: number | null
          top30_control_war: number | null
          top30_expected_regulars: number | null
          top30_value_musd: number | null
          total_value_musd: number | null
        }
        Relationships: []
      }
      model_outputs_season_unified: {
        Row: {
          away_score: number | null
          away_team: string | null
          created_at: string | null
          date: string | null
          ev_flag: string | null
          expected_runs: number | null
          expected_runs_p10: number | null
          expected_runs_p50: number | null
          expected_runs_p90: number | null
          game_pk: number | null
          game_status: string | null
          high_variance_flag: string | null
          home_score: number | null
          home_team: string | null
          kelly_full_ml: number | null
          kelly_full_rl: number | null
          kelly_full_total: number | null
          kelly_quarter_ml: number | null
          kelly_quarter_rl: number | null
          kelly_quarter_total: number | null
          lineup_hash: string | null
          lineup_source: string | null
          lineups_locked: boolean | null
          ml_confidence: number | null
          model_version: string | null
          moneyline: number | null
          our_odds: number | null
          our_total: number | null
          p_cover: number | null
          p_over: number | null
          p_under: number | null
          posterior_age_days: number | null
          prediction_updated_at: string | null
          run_line_confidence: number | null
          run_line_ev_flag: string | null
          spread: number | null
          spread_odds: number | null
          start_time: string | null
          starter: string | null
          team: string | null
          total: number | null
          total_diff: number | null
          total_over_odds: number | null
          total_p10: number | null
          total_p50: number | null
          total_p90: number | null
          total_play: string | null
          total_under_odds: number | null
          updated_at: string | null
          win_prob: number | null
          win_prob_p10: number | null
          win_prob_p90: number | null
        }
        Relationships: []
      }
      player_value_evaluation: {
        Row: {
          fitted_at: string | null
          forward: Json | null
          model_fingerprint: string | null
          model_version: string | null
        }
        Insert: {
          fitted_at?: string | null
          forward?: never
          model_fingerprint?: never
          model_version?: string | null
        }
        Update: {
          fitted_at?: string | null
          forward?: never
          model_fingerprint?: never
          model_version?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      bet_record_summary: {
        Args: { p_from?: string; p_team?: string; p_to?: string }
        Returns: {
          bet_type: string
          losses: number
          pushes: number
          wins: number
        }[]
      }
      betting_headline: {
        Args: never
        Returns: {
          bet_type: string
          losses: number
          pushes: number
          total_payout: number
          total_stake: number
          wins: number
        }[]
      }
      complete_live_evaluation: {
        Args: {
          p_game_pk: number
          p_input_version: string
          p_rows: Json
          p_started_at: string
        }
        Returns: undefined
      }
      live_evaluation_input_version: {
        Args: { p_game_pk: number }
        Returns: string
      }
      live_evaluation_started_at: { Args: never; Returns: string }
      live_evaluation_status: {
        Args: { p_game_pk: number }
        Returns: {
          eval_date: string
          input_version: string
        }[]
      }
      publish_live_evaluation: {
        Args: { p_rows: Json; p_started_at: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  nfl: {
    Tables: {
      award_boards: {
        Row: {
          as_of: string
          award: string
          candidate_id: string
          candidate_name: string
          context_reason: string | null
          context_source: string | null
          drivers: Json
          games: number
          headshot_url: string | null
          model_version: string
          performance_rank: number | null
          performance_score: number | null
          position: string
          predicted_rank: number | null
          probability_status: string
          projected_stats: Json
          rank_change: number | null
          season: number
          season_stats: Json
          team: string
          week: number
          win_probability: number | null
        }
        Insert: {
          as_of: string
          award: string
          candidate_id: string
          candidate_name: string
          context_reason?: string | null
          context_source?: string | null
          drivers: Json
          games: number
          headshot_url?: string | null
          model_version: string
          performance_rank?: number | null
          performance_score?: number | null
          position: string
          predicted_rank?: number | null
          probability_status: string
          projected_stats: Json
          rank_change?: number | null
          season: number
          season_stats?: Json
          team: string
          week: number
          win_probability?: number | null
        }
        Update: {
          as_of?: string
          award?: string
          candidate_id?: string
          candidate_name?: string
          context_reason?: string | null
          context_source?: string | null
          drivers?: Json
          games?: number
          headshot_url?: string | null
          model_version?: string
          performance_rank?: number | null
          performance_score?: number | null
          position?: string
          predicted_rank?: number | null
          probability_status?: string
          projected_stats?: Json
          rank_change?: number | null
          season?: number
          season_stats?: Json
          team?: string
          week?: number
          win_probability?: number | null
        }
        Relationships: []
      }
      award_model_meta: {
        Row: {
          as_of: string
          award: string
          candidate_count: number
          model_version: string
          provenance: Json
          season: number
          status: string
          training_seasons: Json
          validation: Json
          week: number
        }
        Insert: {
          as_of: string
          award: string
          candidate_count: number
          model_version: string
          provenance: Json
          season: number
          status: string
          training_seasons: Json
          validation: Json
          week: number
        }
        Update: {
          as_of?: string
          award?: string
          candidate_count?: number
          model_version?: string
          provenance?: Json
          season?: number
          status?: string
          training_seasons?: Json
          validation?: Json
          week?: number
        }
        Relationships: []
      }
      backtest_predictions: {
        Row: {
          actual_margin: number | null
          away_points: number | null
          away_team: string
          closing_spread: number | null
          game_id: string
          generated_at: string | null
          home_points: number | null
          home_team: string
          model_margin: number | null
          model_version: string | null
          neutral_site: boolean | null
          pure_model_margin: number | null
          season: number
          season_type: string | null
          week: number
          week_index: number | null
        }
        Insert: {
          actual_margin?: number | null
          away_points?: number | null
          away_team: string
          closing_spread?: number | null
          game_id: string
          generated_at?: string | null
          home_points?: number | null
          home_team: string
          model_margin?: number | null
          model_version?: string | null
          neutral_site?: boolean | null
          pure_model_margin?: number | null
          season: number
          season_type?: string | null
          week: number
          week_index?: number | null
        }
        Update: {
          actual_margin?: number | null
          away_points?: number | null
          away_team?: string
          closing_spread?: number | null
          game_id?: string
          generated_at?: string | null
          home_points?: number | null
          home_team?: string
          model_margin?: number | null
          model_version?: string | null
          neutral_site?: boolean | null
          pure_model_margin?: number | null
          season?: number
          season_type?: string | null
          week?: number
          week_index?: number | null
        }
        Relationships: []
      }
      book_quotes: {
        Row: {
          fetched_at: string
          game_id: string
          market: string
          point: number | null
          price: number
          provider_key: string
          provider_last_update: string | null
          selection: string
          source: string
        }
        Insert: {
          fetched_at: string
          game_id: string
          market: string
          point?: number | null
          price: number
          provider_key: string
          provider_last_update?: string | null
          selection: string
          source: string
        }
        Update: {
          fetched_at?: string
          game_id?: string
          market?: string
          point?: number | null
          price?: number
          provider_key?: string
          provider_last_update?: string | null
          selection?: string
          source?: string
        }
        Relationships: []
      }
      closing_lines: {
        Row: {
          away_moneyline: number | null
          fetched_at: string
          game_id: string
          home_moneyline: number | null
          home_spread: number | null
          n_offers: number | null
          observed_at: string
          over_price: number | null
          price_book: string | null
          season: number
          source: string
          spread_away_price: number | null
          spread_home_price: number | null
          start_date: string
          total: number | null
          under_price: number | null
        }
        Insert: {
          away_moneyline?: number | null
          fetched_at: string
          game_id: string
          home_moneyline?: number | null
          home_spread?: number | null
          n_offers?: number | null
          observed_at: string
          over_price?: number | null
          price_book?: string | null
          season: number
          source: string
          spread_away_price?: number | null
          spread_home_price?: number | null
          start_date: string
          total?: number | null
          under_price?: number | null
        }
        Update: {
          away_moneyline?: number | null
          fetched_at?: string
          game_id?: string
          home_moneyline?: number | null
          home_spread?: number | null
          n_offers?: number | null
          observed_at?: string
          over_price?: number | null
          price_book?: string | null
          season?: number
          source?: string
          spread_away_price?: number | null
          spread_home_price?: number | null
          start_date?: string
          total?: number | null
          under_price?: number | null
        }
        Relationships: []
      }
      forecast_input_runs: {
        Row: {
          forecast_as_of: string
          manifest: Json
          recorded_at: string
          run_id: string
          season: number
          week: number
        }
        Insert: {
          forecast_as_of: string
          manifest: Json
          recorded_at?: string
          run_id: string
          season: number
          week: number
        }
        Update: {
          forecast_as_of?: string
          manifest?: Json
          recorded_at?: string
          run_id?: string
          season?: number
          week?: number
        }
        Relationships: []
      }
      forecast_snapshots: {
        Row: {
          as_of: string
          away_absence_adjustment: number | null
          away_qb_adjustment: number | null
          away_team: string
          away_team_abbr: string | null
          degrees_of_freedom: number | null
          distribution: string | null
          div_game: boolean | null
          expected_away_points: number | null
          expected_home_points: number | null
          game_id: string
          home_absence_adjustment: number | null
          home_field_points: number | null
          home_margin: number | null
          home_qb_adjustment: number | null
          home_spread: number | null
          home_team: string
          home_team_abbr: string | null
          margin_sd: number | null
          margin_total_correlation: number | null
          market_home_spread: number | null
          market_informed_away_points: number | null
          market_informed_home_points: number | null
          market_informed_total: number | null
          market_total: number | null
          market_weight: number | null
          model_total: number | null
          model_version: string
          neutral_site: boolean | null
          pure_home_margin: number | null
          pure_home_spread: number | null
          recorded_at: string
          rest_adjustment: number | null
          season: number
          snapshot_id: number
          start_date: string | null
          total_sd: number | null
          week: number
        }
        Insert: {
          as_of: string
          away_absence_adjustment?: number | null
          away_qb_adjustment?: number | null
          away_team: string
          away_team_abbr?: string | null
          degrees_of_freedom?: number | null
          distribution?: string | null
          div_game?: boolean | null
          expected_away_points?: number | null
          expected_home_points?: number | null
          game_id: string
          home_absence_adjustment?: number | null
          home_field_points?: number | null
          home_margin?: number | null
          home_qb_adjustment?: number | null
          home_spread?: number | null
          home_team: string
          home_team_abbr?: string | null
          margin_sd?: number | null
          margin_total_correlation?: number | null
          market_home_spread?: number | null
          market_informed_away_points?: number | null
          market_informed_home_points?: number | null
          market_informed_total?: number | null
          market_total?: number | null
          market_weight?: number | null
          model_total?: number | null
          model_version: string
          neutral_site?: boolean | null
          pure_home_margin?: number | null
          pure_home_spread?: number | null
          recorded_at?: string
          rest_adjustment?: number | null
          season: number
          snapshot_id?: never
          start_date?: string | null
          total_sd?: number | null
          week: number
        }
        Update: {
          as_of?: string
          away_absence_adjustment?: number | null
          away_qb_adjustment?: number | null
          away_team?: string
          away_team_abbr?: string | null
          degrees_of_freedom?: number | null
          distribution?: string | null
          div_game?: boolean | null
          expected_away_points?: number | null
          expected_home_points?: number | null
          game_id?: string
          home_absence_adjustment?: number | null
          home_field_points?: number | null
          home_margin?: number | null
          home_qb_adjustment?: number | null
          home_spread?: number | null
          home_team?: string
          home_team_abbr?: string | null
          margin_sd?: number | null
          margin_total_correlation?: number | null
          market_home_spread?: number | null
          market_informed_away_points?: number | null
          market_informed_home_points?: number | null
          market_informed_total?: number | null
          market_total?: number | null
          market_weight?: number | null
          model_total?: number | null
          model_version?: string
          neutral_site?: boolean | null
          pure_home_margin?: number | null
          pure_home_spread?: number | null
          recorded_at?: string
          rest_adjustment?: number | null
          season?: number
          snapshot_id?: never
          start_date?: string | null
          total_sd?: number | null
          week?: number
        }
        Relationships: []
      }
      game_projections: {
        Row: {
          as_of: string
          away_absence_adjustment: number | null
          away_qb_adjustment: number | null
          away_team: string
          away_team_abbr: string | null
          degrees_of_freedom: number | null
          distribution: string | null
          div_game: boolean | null
          expected_away_points: number | null
          expected_home_points: number | null
          game_id: string
          home_absence_adjustment: number | null
          home_field_points: number | null
          home_margin: number | null
          home_qb_adjustment: number | null
          home_spread: number | null
          home_team: string
          home_team_abbr: string | null
          margin_sd: number | null
          margin_total_correlation: number | null
          market_home_spread: number | null
          market_informed_away_points: number | null
          market_informed_home_points: number | null
          market_informed_total: number | null
          market_total: number | null
          market_weight: number | null
          model_total: number | null
          model_version: string
          neutral_site: boolean | null
          pure_home_margin: number | null
          pure_home_spread: number | null
          rest_adjustment: number | null
          season: number
          start_date: string | null
          total_sd: number | null
          week: number
        }
        Insert: {
          as_of: string
          away_absence_adjustment?: number | null
          away_qb_adjustment?: number | null
          away_team: string
          away_team_abbr?: string | null
          degrees_of_freedom?: number | null
          distribution?: string | null
          div_game?: boolean | null
          expected_away_points?: number | null
          expected_home_points?: number | null
          game_id: string
          home_absence_adjustment?: number | null
          home_field_points?: number | null
          home_margin?: number | null
          home_qb_adjustment?: number | null
          home_spread?: number | null
          home_team: string
          home_team_abbr?: string | null
          margin_sd?: number | null
          margin_total_correlation?: number | null
          market_home_spread?: number | null
          market_informed_away_points?: number | null
          market_informed_home_points?: number | null
          market_informed_total?: number | null
          market_total?: number | null
          market_weight?: number | null
          model_total?: number | null
          model_version: string
          neutral_site?: boolean | null
          pure_home_margin?: number | null
          pure_home_spread?: number | null
          rest_adjustment?: number | null
          season: number
          start_date?: string | null
          total_sd?: number | null
          week: number
        }
        Update: {
          as_of?: string
          away_absence_adjustment?: number | null
          away_qb_adjustment?: number | null
          away_team?: string
          away_team_abbr?: string | null
          degrees_of_freedom?: number | null
          distribution?: string | null
          div_game?: boolean | null
          expected_away_points?: number | null
          expected_home_points?: number | null
          game_id?: string
          home_absence_adjustment?: number | null
          home_field_points?: number | null
          home_margin?: number | null
          home_qb_adjustment?: number | null
          home_spread?: number | null
          home_team?: string
          home_team_abbr?: string | null
          margin_sd?: number | null
          margin_total_correlation?: number | null
          market_home_spread?: number | null
          market_informed_away_points?: number | null
          market_informed_home_points?: number | null
          market_informed_total?: number | null
          market_total?: number | null
          market_weight?: number | null
          model_total?: number | null
          model_version?: string
          neutral_site?: boolean | null
          pure_home_margin?: number | null
          pure_home_spread?: number | null
          rest_adjustment?: number | null
          season?: number
          start_date?: string | null
          total_sd?: number | null
          week?: number
        }
        Relationships: []
      }
      game_results: {
        Row: {
          away_points: number
          away_team: string
          away_team_abbr: string
          closing_spread: number | null
          game_id: string
          home_points: number
          home_team: string
          home_team_abbr: string
          neutral_site: boolean
          season: number
          season_type: string
          source: string
          source_fetched_at: string
          start_date: string
          week: number
        }
        Insert: {
          away_points: number
          away_team: string
          away_team_abbr: string
          closing_spread?: number | null
          game_id: string
          home_points: number
          home_team: string
          home_team_abbr: string
          neutral_site: boolean
          season: number
          season_type: string
          source: string
          source_fetched_at: string
          start_date: string
          week: number
        }
        Update: {
          away_points?: number
          away_team?: string
          away_team_abbr?: string
          closing_spread?: number | null
          game_id?: string
          home_points?: number
          home_team?: string
          home_team_abbr?: string
          neutral_site?: boolean
          season?: number
          season_type?: string
          source?: string
          source_fetched_at?: string
          start_date?: string
          week?: number
        }
        Relationships: []
      }
      graded_games: {
        Row: {
          actual_margin: number
          actual_total: number
          away_points: number
          away_qb_adjustment: number | null
          away_team: string
          away_team_abbr: string
          closing_source: string | null
          closing_spread: number | null
          closing_total: number | null
          degrees_of_freedom: number
          distribution: string | null
          div_game: boolean | null
          forecast_as_of: string
          forecast_market_home_spread: number | null
          forecast_recorded_at: string
          forecast_week: number
          game_id: string
          graded_at: string
          home_points: number
          home_qb_adjustment: number | null
          home_team: string
          home_team_abbr: string
          home_win_probability: number
          margin_sd: number
          market_informed_home_margin: number
          market_informed_total: number | null
          market_weight: number | null
          model_total: number | null
          model_version: string
          neutral_site: boolean
          probability_method: string
          pure_home_margin: number
          rest_adjustment: number | null
          score_source: string
          season: number
          season_type: string
          source_fetched_at: string
          start_date: string
          total_sd: number | null
          week: number
        }
        Insert: {
          actual_margin: number
          actual_total: number
          away_points: number
          away_qb_adjustment?: number | null
          away_team: string
          away_team_abbr: string
          closing_source?: string | null
          closing_spread?: number | null
          closing_total?: number | null
          degrees_of_freedom: number
          distribution?: string | null
          div_game?: boolean | null
          forecast_as_of: string
          forecast_market_home_spread?: number | null
          forecast_recorded_at: string
          forecast_week: number
          game_id: string
          graded_at: string
          home_points: number
          home_qb_adjustment?: number | null
          home_team: string
          home_team_abbr: string
          home_win_probability: number
          margin_sd: number
          market_informed_home_margin: number
          market_informed_total?: number | null
          market_weight?: number | null
          model_total?: number | null
          model_version: string
          neutral_site: boolean
          probability_method: string
          pure_home_margin: number
          rest_adjustment?: number | null
          score_source: string
          season: number
          season_type: string
          source_fetched_at: string
          start_date: string
          total_sd?: number | null
          week: number
        }
        Update: {
          actual_margin?: number
          actual_total?: number
          away_points?: number
          away_qb_adjustment?: number | null
          away_team?: string
          away_team_abbr?: string
          closing_source?: string | null
          closing_spread?: number | null
          closing_total?: number | null
          degrees_of_freedom?: number
          distribution?: string | null
          div_game?: boolean | null
          forecast_as_of?: string
          forecast_market_home_spread?: number | null
          forecast_recorded_at?: string
          forecast_week?: number
          game_id?: string
          graded_at?: string
          home_points?: number
          home_qb_adjustment?: number | null
          home_team?: string
          home_team_abbr?: string
          home_win_probability?: number
          margin_sd?: number
          market_informed_home_margin?: number
          market_informed_total?: number | null
          market_weight?: number | null
          model_total?: number | null
          model_version?: string
          neutral_site?: boolean
          probability_method?: string
          pure_home_margin?: number
          rest_adjustment?: number | null
          score_source?: string
          season?: number
          season_type?: string
          source_fetched_at?: string
          start_date?: string
          total_sd?: number | null
          week?: number
        }
        Relationships: []
      }
      live_win_probability: {
        Row: {
          game_id: string
          payload: Json
          updated_at: string
        }
        Insert: {
          game_id: string
          payload: Json
          updated_at: string
        }
        Update: {
          game_id?: string
          payload?: Json
          updated_at?: string
        }
        Relationships: []
      }
      market_comparisons: {
        Row: {
          away_team: string | null
          best_offer_bet_link: string | null
          best_offer_edge_points: number | null
          best_offer_edge_standardized: number | null
          best_offer_event_link: string | null
          best_offer_expected_value_per_unit: number | null
          best_offer_market: string | null
          best_offer_market_link: string | null
          best_offer_model_cover_probability: number | null
          best_offer_model_fair_price: number | null
          best_offer_point: number | null
          best_offer_price: number | null
          best_offer_provider: string | null
          best_offer_provider_key: string | null
          best_offer_provider_last_update: string | null
          best_offer_selection: string | null
          executable_offer_available: boolean | null
          game_id: string
          home_team: string | null
          margin_sd: number | null
          market_available: boolean | null
          model_as_of: string | null
          model_home_spread: number | null
          model_total: number | null
          priced_offer_available: boolean | null
          recommendation_status: string | null
          review_status: string | null
          start_date: string | null
          total_sd: number | null
        }
        Insert: {
          away_team?: string | null
          best_offer_bet_link?: string | null
          best_offer_edge_points?: number | null
          best_offer_edge_standardized?: number | null
          best_offer_event_link?: string | null
          best_offer_expected_value_per_unit?: number | null
          best_offer_market?: string | null
          best_offer_market_link?: string | null
          best_offer_model_cover_probability?: number | null
          best_offer_model_fair_price?: number | null
          best_offer_point?: number | null
          best_offer_price?: number | null
          best_offer_provider?: string | null
          best_offer_provider_key?: string | null
          best_offer_provider_last_update?: string | null
          best_offer_selection?: string | null
          executable_offer_available?: boolean | null
          game_id: string
          home_team?: string | null
          margin_sd?: number | null
          market_available?: boolean | null
          model_as_of?: string | null
          model_home_spread?: number | null
          model_total?: number | null
          priced_offer_available?: boolean | null
          recommendation_status?: string | null
          review_status?: string | null
          start_date?: string | null
          total_sd?: number | null
        }
        Update: {
          away_team?: string | null
          best_offer_bet_link?: string | null
          best_offer_edge_points?: number | null
          best_offer_edge_standardized?: number | null
          best_offer_event_link?: string | null
          best_offer_expected_value_per_unit?: number | null
          best_offer_market?: string | null
          best_offer_market_link?: string | null
          best_offer_model_cover_probability?: number | null
          best_offer_model_fair_price?: number | null
          best_offer_point?: number | null
          best_offer_price?: number | null
          best_offer_provider?: string | null
          best_offer_provider_key?: string | null
          best_offer_provider_last_update?: string | null
          best_offer_selection?: string | null
          executable_offer_available?: boolean | null
          game_id?: string
          home_team?: string | null
          margin_sd?: number | null
          market_available?: boolean | null
          model_as_of?: string | null
          model_home_spread?: number | null
          model_total?: number | null
          priced_offer_available?: boolean | null
          recommendation_status?: string | null
          review_status?: string | null
          start_date?: string | null
          total_sd?: number | null
        }
        Relationships: []
      }
      market_snapshots: {
        Row: {
          fetched_at: string
          game_id: string
          home_spread: number | null
          season: number
          spread_books: number | null
          total: number | null
          total_books: number | null
          week: number
        }
        Insert: {
          fetched_at: string
          game_id: string
          home_spread?: number | null
          season: number
          spread_books?: number | null
          total?: number | null
          total_books?: number | null
          week: number
        }
        Update: {
          fetched_at?: string
          game_id?: string
          home_spread?: number | null
          season?: number
          spread_books?: number | null
          total?: number | null
          total_books?: number | null
          week?: number
        }
        Relationships: []
      }
      performance_metrics: {
        Row: {
          brier_score: number | null
          closer_than_market_share: number | null
          computed_at: string
          coverage_50: number | null
          coverage_80: number | null
          coverage_90: number | null
          games: number
          games_with_market: number | null
          log_loss: number | null
          margin_bias: number | null
          margin_mae: number | null
          margin_rmse: number | null
          market_mae: number | null
          model_minus_market_mae: number | null
          model_minus_market_mae_ci_high: number | null
          model_minus_market_mae_ci_low: number | null
          prediction_source: string
          probability_games: number | null
          season: number
          segment: string
          segment_kind: string
          segment_order: number
          thin_sample: boolean
          total_bias: number | null
          total_games: number | null
          total_mae: number | null
          total_rmse: number | null
        }
        Insert: {
          brier_score?: number | null
          closer_than_market_share?: number | null
          computed_at: string
          coverage_50?: number | null
          coverage_80?: number | null
          coverage_90?: number | null
          games: number
          games_with_market?: number | null
          log_loss?: number | null
          margin_bias?: number | null
          margin_mae?: number | null
          margin_rmse?: number | null
          market_mae?: number | null
          model_minus_market_mae?: number | null
          model_minus_market_mae_ci_high?: number | null
          model_minus_market_mae_ci_low?: number | null
          prediction_source: string
          probability_games?: number | null
          season: number
          segment: string
          segment_kind: string
          segment_order: number
          thin_sample: boolean
          total_bias?: number | null
          total_games?: number | null
          total_mae?: number | null
          total_rmse?: number | null
        }
        Update: {
          brier_score?: number | null
          closer_than_market_share?: number | null
          computed_at?: string
          coverage_50?: number | null
          coverage_80?: number | null
          coverage_90?: number | null
          games?: number
          games_with_market?: number | null
          log_loss?: number | null
          margin_bias?: number | null
          margin_mae?: number | null
          margin_rmse?: number | null
          market_mae?: number | null
          model_minus_market_mae?: number | null
          model_minus_market_mae_ci_high?: number | null
          model_minus_market_mae_ci_low?: number | null
          prediction_source?: string
          probability_games?: number | null
          season?: number
          segment?: string
          segment_kind?: string
          segment_order?: number
          thin_sample?: boolean
          total_bias?: number | null
          total_games?: number | null
          total_mae?: number | null
          total_rmse?: number | null
        }
        Relationships: []
      }
      player_season_stats: {
        Row: {
          athlete_id: string
          position_group: string
          season: number
          stats: number[]
          updated_at: string
          week: number
        }
        Insert: {
          athlete_id: string
          position_group: string
          season: number
          stats: number[]
          updated_at?: string
          week: number
        }
        Update: {
          athlete_id?: string
          position_group?: string
          season?: number
          stats?: number[]
          updated_at?: string
          week?: number
        }
        Relationships: []
      }
      playoff_forecast_history: {
        Row: {
          payload: Json
          published_at: string
          season: number
        }
        Insert: {
          payload: Json
          published_at?: string
          season: number
        }
        Update: {
          payload?: Json
          published_at?: string
          season?: number
        }
        Relationships: []
      }
      playoff_forecasts: {
        Row: {
          payload: Json
          published_at: string
          season: number
        }
        Insert: {
          payload: Json
          published_at?: string
          season: number
        }
        Update: {
          payload?: Json
          published_at?: string
          season?: number
        }
        Relationships: []
      }
      position_grade_evaluation: {
        Row: {
          baseline: string
          baseline_spearman: number
          checkpoint_week: number | null
          computed_at: string
          difference: number
          difference_ci_high: number | null
          difference_ci_low: number | null
          evaluation: string
          grade_spearman: number
          holdout_status: string
          model_version: string
          player_seasons: number
          players: number | null
          position_group: string
          sample_set: string
          seasons: string
          target: string
          thin_sample: boolean
          validation_season: number
        }
        Insert: {
          baseline: string
          baseline_spearman: number
          checkpoint_week?: number | null
          computed_at: string
          difference: number
          difference_ci_high?: number | null
          difference_ci_low?: number | null
          evaluation: string
          grade_spearman: number
          holdout_status: string
          model_version: string
          player_seasons: number
          players?: number | null
          position_group: string
          sample_set: string
          seasons: string
          target: string
          thin_sample: boolean
          validation_season: number
        }
        Update: {
          baseline?: string
          baseline_spearman?: number
          checkpoint_week?: number | null
          computed_at?: string
          difference?: number
          difference_ci_high?: number | null
          difference_ci_low?: number | null
          evaluation?: string
          grade_spearman?: number
          holdout_status?: string
          model_version?: string
          player_seasons?: number
          players?: number | null
          position_group?: string
          sample_set?: string
          seasons?: string
          target?: string
          thin_sample?: boolean
          validation_season?: number
        }
        Relationships: []
      }
      position_traits: {
        Row: {
          as_of: string
          athlete_id: string
          athlete_name: string | null
          games: number | null
          headshot_url: string | null
          in_grade: boolean
          kind: string | null
          model_version: string
          percentile: number | null
          points_above_replacement: number | null
          position_group: string
          reliability: number | null
          season: number
          team: string | null
          trait: string
          uncertainty: number | null
          value: number | null
          week: number
        }
        Insert: {
          as_of: string
          athlete_id: string
          athlete_name?: string | null
          games?: number | null
          headshot_url?: string | null
          in_grade: boolean
          kind?: string | null
          model_version: string
          percentile?: number | null
          points_above_replacement?: number | null
          position_group: string
          reliability?: number | null
          season: number
          team?: string | null
          trait: string
          uncertainty?: number | null
          value?: number | null
          week: number
        }
        Update: {
          as_of?: string
          athlete_id?: string
          athlete_name?: string | null
          games?: number | null
          headshot_url?: string | null
          in_grade?: boolean
          kind?: string | null
          model_version?: string
          percentile?: number | null
          points_above_replacement?: number | null
          position_group?: string
          reliability?: number | null
          season?: number
          team?: string | null
          trait?: string
          uncertainty?: number | null
          value?: number | null
          week?: number
        }
        Relationships: []
      }
      position_traits_history: {
        Row: {
          as_of: string
          athlete_id: string
          games: number | null
          in_grade: boolean
          kind: string | null
          model_version: string
          percentile: number | null
          points_above_replacement: number | null
          position_group: string
          reliability: number | null
          season: number
          team: string | null
          trait: string
          uncertainty: number | null
          value: number | null
          week: number
        }
        Insert: {
          as_of: string
          athlete_id: string
          games?: number | null
          in_grade: boolean
          kind?: string | null
          model_version: string
          percentile?: number | null
          points_above_replacement?: number | null
          position_group: string
          reliability?: number | null
          season: number
          team?: string | null
          trait: string
          uncertainty?: number | null
          value?: number | null
          week: number
        }
        Update: {
          as_of?: string
          athlete_id?: string
          games?: number | null
          in_grade?: boolean
          kind?: string | null
          model_version?: string
          percentile?: number | null
          points_above_replacement?: number | null
          position_group?: string
          reliability?: number | null
          season?: number
          team?: string | null
          trait?: string
          uncertainty?: number | null
          value?: number | null
          week?: number
        }
        Relationships: []
      }
      recommendation_revisions: {
        Row: {
          game_id: string
          market: string
          previous_record: Json
          published_at: string
          reason: string
          superseded_at: string
        }
        Insert: {
          game_id: string
          market: string
          previous_record: Json
          published_at: string
          reason?: string
          superseded_at?: string
        }
        Update: {
          game_id?: string
          market?: string
          previous_record?: Json
          published_at?: string
          reason?: string
          superseded_at?: string
        }
        Relationships: []
      }
      recommendation_schedule: {
        Row: {
          away_points: number | null
          away_team: string
          completed: boolean
          game_id: string
          game_status: string
          home_points: number | null
          home_team: string
          observed_at: string
          season: number
          start_date: string | null
        }
        Insert: {
          away_points?: number | null
          away_team: string
          completed: boolean
          game_id: string
          game_status: string
          home_points?: number | null
          home_team: string
          observed_at: string
          season: number
          start_date?: string | null
        }
        Update: {
          away_points?: number | null
          away_team?: string
          completed?: boolean
          game_id?: string
          game_status?: string
          home_points?: number | null
          home_team?: string
          observed_at?: string
          season?: number
          start_date?: string | null
        }
        Relationships: []
      }
      recommendations: {
        Row: {
          away_missing_input_count: number | null
          away_points: number | null
          away_team: string
          data_flags: Json
          decision_at: string
          degrees_of_freedom: number | null
          edge_points: number | null
          execution_eligibility_verified: boolean
          expected_value_per_unit: number | null
          forecast_as_of: string
          game_id: string
          graded_at: string | null
          home_missing_input_count: number | null
          home_points: number | null
          home_team: string
          margin_sd: number
          market: string
          market_fetched_at: string | null
          market_total: number | null
          match_score: number | null
          model_home_margin: number
          model_total: number
          model_version: string
          odds_api_event_id: string | null
          odds_source: string | null
          outcome: string
          point: number | null
          policy_version: string
          price: number | null
          pricing_weights: Json
          probability_edge: number | null
          profit_units: number | null
          provider: string | null
          provider_key: string | null
          provider_last_update: string | null
          provider_start_date: string | null
          published_at: string
          push_probability: number | null
          reason: string
          result_source_at: string | null
          season: number
          selection: string | null
          settlement_reason: string | null
          side: string | null
          source_timestamps: Json
          stake_units: number
          start_date: string
          status: string
          total_sd: number
          week: number
          win_probability: number | null
        }
        Insert: {
          away_missing_input_count?: number | null
          away_points?: number | null
          away_team: string
          data_flags: Json
          decision_at: string
          degrees_of_freedom?: number | null
          edge_points?: number | null
          execution_eligibility_verified?: boolean
          expected_value_per_unit?: number | null
          forecast_as_of: string
          game_id: string
          graded_at?: string | null
          home_missing_input_count?: number | null
          home_points?: number | null
          home_team: string
          margin_sd: number
          market: string
          market_fetched_at?: string | null
          market_total?: number | null
          match_score?: number | null
          model_home_margin: number
          model_total: number
          model_version: string
          odds_api_event_id?: string | null
          odds_source?: string | null
          outcome?: string
          point?: number | null
          policy_version: string
          price?: number | null
          pricing_weights: Json
          probability_edge?: number | null
          profit_units?: number | null
          provider?: string | null
          provider_key?: string | null
          provider_last_update?: string | null
          provider_start_date?: string | null
          published_at?: string
          push_probability?: number | null
          reason: string
          result_source_at?: string | null
          season: number
          selection?: string | null
          settlement_reason?: string | null
          side?: string | null
          source_timestamps: Json
          stake_units: number
          start_date: string
          status: string
          total_sd: number
          week: number
          win_probability?: number | null
        }
        Update: {
          away_missing_input_count?: number | null
          away_points?: number | null
          away_team?: string
          data_flags?: Json
          decision_at?: string
          degrees_of_freedom?: number | null
          edge_points?: number | null
          execution_eligibility_verified?: boolean
          expected_value_per_unit?: number | null
          forecast_as_of?: string
          game_id?: string
          graded_at?: string | null
          home_missing_input_count?: number | null
          home_points?: number | null
          home_team?: string
          margin_sd?: number
          market?: string
          market_fetched_at?: string | null
          market_total?: number | null
          match_score?: number | null
          model_home_margin?: number
          model_total?: number
          model_version?: string
          odds_api_event_id?: string | null
          odds_source?: string | null
          outcome?: string
          point?: number | null
          policy_version?: string
          price?: number | null
          pricing_weights?: Json
          probability_edge?: number | null
          profit_units?: number | null
          provider?: string | null
          provider_key?: string | null
          provider_last_update?: string | null
          provider_start_date?: string | null
          published_at?: string
          push_probability?: number | null
          reason?: string
          result_source_at?: string | null
          season?: number
          selection?: string | null
          settlement_reason?: string | null
          side?: string | null
          source_timestamps?: Json
          stake_units?: number
          start_date?: string
          status?: string
          total_sd?: number
          week?: number
          win_probability?: number | null
        }
        Relationships: []
      }
      season_win_total_history: {
        Row: {
          as_of: string
          conference: string | null
          depth_chart_as_of: string | null
          division: string | null
          games_played: number
          games_remaining: number
          losses: number
          model_version: string
          projected_wins: number
          ratings_through_date: string | null
          ratings_through_week: number
          remaining_expected_wins: number
          schedule_fetched_at: string
          season: number
          simulation_count: number
          simulation_seed: number
          sportsbook_source_date: string | null
          sportsbook_source_name: string | null
          sportsbook_source_url: string | null
          sportsbook_win_total: number | null
          team: string
          team_abbr: string
          ties: number
          wins: number
          wins_p10: number
          wins_p50: number
          wins_p90: number
        }
        Insert: {
          as_of: string
          conference?: string | null
          depth_chart_as_of?: string | null
          division?: string | null
          games_played: number
          games_remaining: number
          losses: number
          model_version: string
          projected_wins: number
          ratings_through_date?: string | null
          ratings_through_week: number
          remaining_expected_wins: number
          schedule_fetched_at: string
          season: number
          simulation_count: number
          simulation_seed: number
          sportsbook_source_date?: string | null
          sportsbook_source_name?: string | null
          sportsbook_source_url?: string | null
          sportsbook_win_total?: number | null
          team: string
          team_abbr: string
          ties: number
          wins: number
          wins_p10: number
          wins_p50: number
          wins_p90: number
        }
        Update: {
          as_of?: string
          conference?: string | null
          depth_chart_as_of?: string | null
          division?: string | null
          games_played?: number
          games_remaining?: number
          losses?: number
          model_version?: string
          projected_wins?: number
          ratings_through_date?: string | null
          ratings_through_week?: number
          remaining_expected_wins?: number
          schedule_fetched_at?: string
          season?: number
          simulation_count?: number
          simulation_seed?: number
          sportsbook_source_date?: string | null
          sportsbook_source_name?: string | null
          sportsbook_source_url?: string | null
          sportsbook_win_total?: number | null
          team?: string
          team_abbr?: string
          ties?: number
          wins?: number
          wins_p10?: number
          wins_p50?: number
          wins_p90?: number
        }
        Relationships: []
      }
      season_win_totals: {
        Row: {
          as_of: string
          conference: string | null
          depth_chart_as_of: string | null
          division: string | null
          games_played: number
          games_remaining: number
          losses: number
          model_version: string
          projected_wins: number
          ratings_through_date: string | null
          ratings_through_week: number
          remaining_expected_wins: number
          schedule_fetched_at: string
          season: number
          simulation_count: number
          simulation_seed: number
          sportsbook_source_date: string | null
          sportsbook_source_name: string | null
          sportsbook_source_url: string | null
          sportsbook_win_total: number | null
          team: string
          team_abbr: string
          ties: number
          wins: number
          wins_p10: number
          wins_p50: number
          wins_p90: number
        }
        Insert: {
          as_of: string
          conference?: string | null
          depth_chart_as_of?: string | null
          division?: string | null
          games_played: number
          games_remaining: number
          losses: number
          model_version: string
          projected_wins: number
          ratings_through_date?: string | null
          ratings_through_week: number
          remaining_expected_wins: number
          schedule_fetched_at: string
          season: number
          simulation_count: number
          simulation_seed: number
          sportsbook_source_date?: string | null
          sportsbook_source_name?: string | null
          sportsbook_source_url?: string | null
          sportsbook_win_total?: number | null
          team: string
          team_abbr: string
          ties: number
          wins: number
          wins_p10: number
          wins_p50: number
          wins_p90: number
        }
        Update: {
          as_of?: string
          conference?: string | null
          depth_chart_as_of?: string | null
          division?: string | null
          games_played?: number
          games_remaining?: number
          losses?: number
          model_version?: string
          projected_wins?: number
          ratings_through_date?: string | null
          ratings_through_week?: number
          remaining_expected_wins?: number
          schedule_fetched_at?: string
          season?: number
          simulation_count?: number
          simulation_seed?: number
          sportsbook_source_date?: string | null
          sportsbook_source_name?: string | null
          sportsbook_source_url?: string | null
          sportsbook_win_total?: number | null
          team?: string
          team_abbr?: string
          ties?: number
          wins?: number
          wins_p10?: number
          wins_p50?: number
          wins_p90?: number
        }
        Relationships: []
      }
      team_ratings: {
        Row: {
          as_of: string
          conference: string | null
          defense_points: number | null
          division: string | null
          expected_drives: number | null
          forecast_alignment_points: number | null
          market_rating: number | null
          market_rating_games: number | null
          missing_input_count: number | null
          model_version: string
          offense_points: number | null
          power_rating: number
          power_rating_sd: number | null
          scoring_environment: number | null
          season: number
          team: string
          team_abbr: string
          week: number
        }
        Insert: {
          as_of: string
          conference?: string | null
          defense_points?: number | null
          division?: string | null
          expected_drives?: number | null
          forecast_alignment_points?: number | null
          market_rating?: number | null
          market_rating_games?: number | null
          missing_input_count?: number | null
          model_version: string
          offense_points?: number | null
          power_rating: number
          power_rating_sd?: number | null
          scoring_environment?: number | null
          season: number
          team: string
          team_abbr: string
          week: number
        }
        Update: {
          as_of?: string
          conference?: string | null
          defense_points?: number | null
          division?: string | null
          expected_drives?: number | null
          forecast_alignment_points?: number | null
          market_rating?: number | null
          market_rating_games?: number | null
          missing_input_count?: number | null
          model_version?: string
          offense_points?: number | null
          power_rating?: number
          power_rating_sd?: number | null
          scoring_environment?: number | null
          season?: number
          team?: string
          team_abbr?: string
          week?: number
        }
        Relationships: []
      }
      team_unit_ratings: {
        Row: {
          as_of: string
          model_version: string
          pass_block: number | null
          pass_defense: number | null
          pass_offense: number | null
          run_block: number | null
          rush_defense: number | null
          rush_offense: number | null
          season: number
          special_teams: number | null
          team: string
          team_abbr: string
          week: number
        }
        Insert: {
          as_of: string
          model_version: string
          pass_block?: number | null
          pass_defense?: number | null
          pass_offense?: number | null
          run_block?: number | null
          rush_defense?: number | null
          rush_offense?: number | null
          season: number
          special_teams?: number | null
          team: string
          team_abbr: string
          week: number
        }
        Update: {
          as_of?: string
          model_version?: string
          pass_block?: number | null
          pass_defense?: number | null
          pass_offense?: number | null
          run_block?: number | null
          rush_defense?: number | null
          rush_offense?: number | null
          season?: number
          special_teams?: number | null
          team?: string
          team_abbr?: string
          week?: number
        }
        Relationships: []
      }
      teams: {
        Row: {
          alternate_color: string | null
          color: string | null
          logo_dark: string | null
          logo_light: string | null
          team: string
          team_abbr: string
        }
        Insert: {
          alternate_color?: string | null
          color?: string | null
          logo_dark?: string | null
          logo_light?: string | null
          team: string
          team_abbr: string
        }
        Update: {
          alternate_color?: string | null
          color?: string | null
          logo_dark?: string | null
          logo_light?: string | null
          team?: string
          team_abbr?: string
        }
        Relationships: []
      }
      teaser_legs: {
        Row: {
          away_points: number | null
          books: number
          decision_at: string
          game_id: string
          graded_at: string | null
          home_points: number | null
          outcome: string
          point: number
          recorded_at: string
          season: number
          side: string
          start_date: string
          team: string
          teased_point: number
          week: number
        }
        Insert: {
          away_points?: number | null
          books: number
          decision_at: string
          game_id: string
          graded_at?: string | null
          home_points?: number | null
          outcome?: string
          point: number
          recorded_at?: string
          season: number
          side: string
          start_date: string
          team: string
          teased_point: number
          week: number
        }
        Update: {
          away_points?: number | null
          books?: number
          decision_at?: string
          game_id?: string
          graded_at?: string | null
          home_points?: number | null
          outcome?: string
          point?: number
          recorded_at?: string
          season?: number
          side?: string
          start_date?: string
          team?: string
          teased_point?: number
          week?: number
        }
        Relationships: []
      }
    }
    Views: {
      graded_game_ledger: {
        Row: {
          away_points: number | null
          closing_source: string | null
          closing_spread: number | null
          closing_total: number | null
          degrees_of_freedom: number | null
          forecast_as_of: string | null
          forecast_market_home_spread: number | null
          forecast_market_total: number | null
          forecast_recorded_at: string | null
          game_id: string | null
          graded_at: string | null
          grading_rule: string | null
          home_points: number | null
          home_win_probability: number | null
          input_run_id: string | null
          input_run_recorded_at: string | null
          kickoff: string | null
          margin_sd: number | null
          model_total: number | null
          model_version: string | null
          probability_method: string | null
          published_home_margin: number | null
          published_total: number | null
          pure_home_margin: number | null
          score_source: string | null
          season: number | null
          snapshot_id: number | null
          source_fetched_at: string | null
          week: number | null
        }
        Relationships: []
      }
      live_predictions: {
        Row: {
          actual_margin: number | null
          away_points: number | null
          away_team: string | null
          closing_absolute_error: number | null
          closing_source: string | null
          closing_spread: number | null
          forecast_as_of: string | null
          forecast_recorded_at: string | null
          game_id: string | null
          home_points: number | null
          home_team: string | null
          model_absolute_error: number | null
          model_margin: number | null
          model_version: string | null
          neutral_site: boolean | null
          pure_absolute_error: number | null
          pure_model_margin: number | null
          season: number | null
          season_type: string | null
          source_fetched_at: string | null
          start_date: string | null
          week: number | null
          week_index: number | null
        }
        Relationships: []
      }
      recommendation_performance: {
        Row: {
          average_ev: number | null
          first_decision_at: string | null
          last_decision_at: string | null
          last_graded_at: string | null
          losses: number | null
          no_plays: number | null
          pending: number | null
          picks: number | null
          profit_units: number | null
          pushes: number | null
          roi: number | null
          season: number | null
          segment: string | null
          segment_kind: string | null
          staked_units: number | null
          thin_sample: boolean | null
          unique_games: number | null
          voids: number | null
          win_rate: number | null
          wins: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      can_refresh_qb_pick: {
        Args: {
          previous: Database["nfl"]["Tables"]["recommendations"]["Row"]
          revised: Database["nfl"]["Tables"]["recommendations"]["Row"]
        }
        Returns: boolean
      }
      forecast_accuracy: { Args: { p_source?: string }; Returns: Json }
      publish_position_grade_evaluation: {
        Args: { payload: Json }
        Returns: number
      }
      recommendation_dashboard: {
        Args: { p_from?: string; p_market?: string; p_season?: number }
        Returns: Json
      }
      recommendation_history: {
        Args: {
          p_from?: string
          p_market?: string
          p_page?: number
          p_season?: number
        }
        Returns: Json
      }
      recommendation_summary: {
        Args: { p_from?: string; p_market?: string; p_season?: number }
        Returns: {
          average_ev: number | null
          first_decision_at: string | null
          last_decision_at: string | null
          last_graded_at: string | null
          losses: number | null
          no_plays: number | null
          pending: number | null
          picks: number | null
          profit_units: number | null
          pushes: number | null
          roi: number | null
          season: number | null
          segment: string | null
          segment_kind: string | null
          staked_units: number | null
          thin_sample: boolean | null
          unique_games: number | null
          voids: number | null
          win_rate: number | null
          wins: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "recommendation_performance"
          isOneToOne: false
          isSetofReturn: true
        }
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  nhl: {
    Tables: {
      backtest_predictions: {
        Row: {
          away_goals: number
          away_lambda: number
          away_team: string
          closing_away_price: number | null
          closing_home_price: number | null
          closing_source: string | null
          closing_total: number | null
          game_date: string
          game_id: string
          home_goals: number
          home_lambda: number
          home_team: string
          home_win_prob: number
          last_period_type: string | null
          model_total: number
          season: number
        }
        Insert: {
          away_goals: number
          away_lambda: number
          away_team: string
          closing_away_price?: number | null
          closing_home_price?: number | null
          closing_source?: string | null
          closing_total?: number | null
          game_date: string
          game_id: string
          home_goals: number
          home_lambda: number
          home_team: string
          home_win_prob: number
          last_period_type?: string | null
          model_total: number
          season: number
        }
        Update: {
          away_goals?: number
          away_lambda?: number
          away_team?: string
          closing_away_price?: number | null
          closing_home_price?: number | null
          closing_source?: string | null
          closing_total?: number | null
          game_date?: string
          game_id?: string
          home_goals?: number
          home_lambda?: number
          home_team?: string
          home_win_prob?: number
          last_period_type?: string | null
          model_total?: number
          season?: number
        }
        Relationships: []
      }
      closing_lines: {
        Row: {
          away_moneyline: number | null
          fetched_at: string
          game_id: string
          home_moneyline: number | null
          home_spread: number | null
          observed_at: string
          over_price: number | null
          season: number
          source: string
          spread_away_price: number | null
          spread_home_price: number | null
          start_date: string
          total: number | null
          under_price: number | null
        }
        Insert: {
          away_moneyline?: number | null
          fetched_at: string
          game_id: string
          home_moneyline?: number | null
          home_spread?: number | null
          observed_at: string
          over_price?: number | null
          season: number
          source: string
          spread_away_price?: number | null
          spread_home_price?: number | null
          start_date: string
          total?: number | null
          under_price?: number | null
        }
        Update: {
          away_moneyline?: number | null
          fetched_at?: string
          game_id?: string
          home_moneyline?: number | null
          home_spread?: number | null
          observed_at?: string
          over_price?: number | null
          season?: number
          source?: string
          spread_away_price?: number | null
          spread_home_price?: number | null
          start_date?: string
          total?: number | null
          under_price?: number | null
        }
        Relationships: []
      }
      forecast_snapshots: {
        Row: {
          as_of: string
          away_fair_decimal: number
          away_fair_price: number
          away_lambda: number
          away_minimum_price: number
          away_team: string
          away_team_abbr: string
          away_win_prob: number
          game_date: string
          game_id: string
          home_fair_decimal: number
          home_fair_price: number
          home_lambda: number
          home_minimum_price: number
          home_team: string
          home_team_abbr: string
          home_win_prob: number
          market_home_prob: number | null
          market_total: number | null
          missing_input_count: number
          model_total: number
          model_version: string
          pure_home_win_prob: number | null
          pure_model_total: number | null
          recorded_at: string
          season: number
          snapshot_id: number
          start_date: string
        }
        Insert: {
          as_of: string
          away_fair_decimal: number
          away_fair_price: number
          away_lambda: number
          away_minimum_price: number
          away_team: string
          away_team_abbr: string
          away_win_prob: number
          game_date: string
          game_id: string
          home_fair_decimal: number
          home_fair_price: number
          home_lambda: number
          home_minimum_price: number
          home_team: string
          home_team_abbr: string
          home_win_prob: number
          market_home_prob?: number | null
          market_total?: number | null
          missing_input_count: number
          model_total: number
          model_version: string
          pure_home_win_prob?: number | null
          pure_model_total?: number | null
          recorded_at?: string
          season: number
          snapshot_id?: never
          start_date: string
        }
        Update: {
          as_of?: string
          away_fair_decimal?: number
          away_fair_price?: number
          away_lambda?: number
          away_minimum_price?: number
          away_team?: string
          away_team_abbr?: string
          away_win_prob?: number
          game_date?: string
          game_id?: string
          home_fair_decimal?: number
          home_fair_price?: number
          home_lambda?: number
          home_minimum_price?: number
          home_team?: string
          home_team_abbr?: string
          home_win_prob?: number
          market_home_prob?: number | null
          market_total?: number | null
          missing_input_count?: number
          model_total?: number
          model_version?: string
          pure_home_win_prob?: number | null
          pure_model_total?: number | null
          recorded_at?: string
          season?: number
          snapshot_id?: never
          start_date?: string
        }
        Relationships: []
      }
      game_projections: {
        Row: {
          as_of: string
          away_fair_decimal: number
          away_fair_price: number
          away_lambda: number
          away_minimum_price: number
          away_team: string
          away_team_abbr: string
          away_win_prob: number
          game_date: string
          game_id: string
          home_fair_decimal: number
          home_fair_price: number
          home_lambda: number
          home_minimum_price: number
          home_team: string
          home_team_abbr: string
          home_win_prob: number
          market_home_prob: number | null
          market_total: number | null
          missing_input_count: number
          model_total: number
          model_version: string
          pure_home_win_prob: number | null
          pure_model_total: number | null
          season: number
          start_date: string
        }
        Insert: {
          as_of: string
          away_fair_decimal: number
          away_fair_price: number
          away_lambda: number
          away_minimum_price: number
          away_team: string
          away_team_abbr: string
          away_win_prob: number
          game_date: string
          game_id: string
          home_fair_decimal: number
          home_fair_price: number
          home_lambda: number
          home_minimum_price: number
          home_team: string
          home_team_abbr: string
          home_win_prob: number
          market_home_prob?: number | null
          market_total?: number | null
          missing_input_count: number
          model_total: number
          model_version: string
          pure_home_win_prob?: number | null
          pure_model_total?: number | null
          season: number
          start_date: string
        }
        Update: {
          as_of?: string
          away_fair_decimal?: number
          away_fair_price?: number
          away_lambda?: number
          away_minimum_price?: number
          away_team?: string
          away_team_abbr?: string
          away_win_prob?: number
          game_date?: string
          game_id?: string
          home_fair_decimal?: number
          home_fair_price?: number
          home_lambda?: number
          home_minimum_price?: number
          home_team?: string
          home_team_abbr?: string
          home_win_prob?: number
          market_home_prob?: number | null
          market_total?: number | null
          missing_input_count?: number
          model_total?: number
          model_version?: string
          pure_home_win_prob?: number | null
          pure_model_total?: number | null
          season?: number
          start_date?: string
        }
        Relationships: []
      }
      game_results: {
        Row: {
          away_goals: number
          away_team: string
          away_team_abbr: string
          game_date: string
          game_id: string
          home_goals: number
          home_team: string
          home_team_abbr: string
          last_period_type: string
          season: number
          source: string
          source_fetched_at: string
          start_date: string
        }
        Insert: {
          away_goals: number
          away_team: string
          away_team_abbr: string
          game_date: string
          game_id: string
          home_goals: number
          home_team: string
          home_team_abbr: string
          last_period_type: string
          season: number
          source: string
          source_fetched_at: string
          start_date: string
        }
        Update: {
          away_goals?: number
          away_team?: string
          away_team_abbr?: string
          game_date?: string
          game_id?: string
          home_goals?: number
          home_team?: string
          home_team_abbr?: string
          last_period_type?: string
          season?: number
          source?: string
          source_fetched_at?: string
          start_date?: string
        }
        Relationships: []
      }
      live_win_probability: {
        Row: {
          game_id: string
          payload: Json
          updated_at: string
        }
        Insert: {
          game_id: string
          payload: Json
          updated_at: string
        }
        Update: {
          game_id?: string
          payload?: Json
          updated_at?: string
        }
        Relationships: []
      }
      market_snapshots: {
        Row: {
          away_price: number | null
          away_puck_price: number | null
          away_regulation_price: number | null
          draw_price: number | null
          fetched_at: string
          game_id: string
          home_price: number | null
          home_puck_price: number | null
          home_regulation_price: number | null
          over_price: number | null
          provider_key: string
          provider_last_update: string | null
          puck_line: number | null
          quote_verifications: Json
          total_line: number | null
          under_price: number | null
        }
        Insert: {
          away_price?: number | null
          away_puck_price?: number | null
          away_regulation_price?: number | null
          draw_price?: number | null
          fetched_at: string
          game_id: string
          home_price?: number | null
          home_puck_price?: number | null
          home_regulation_price?: number | null
          over_price?: number | null
          provider_key: string
          provider_last_update?: string | null
          puck_line?: number | null
          quote_verifications?: Json
          total_line?: number | null
          under_price?: number | null
        }
        Update: {
          away_price?: number | null
          away_puck_price?: number | null
          away_regulation_price?: number | null
          draw_price?: number | null
          fetched_at?: string
          game_id?: string
          home_price?: number | null
          home_puck_price?: number | null
          home_regulation_price?: number | null
          over_price?: number | null
          provider_key?: string
          provider_last_update?: string | null
          puck_line?: number | null
          quote_verifications?: Json
          total_line?: number | null
          under_price?: number | null
        }
        Relationships: []
      }
      morning_rosters: {
        Row: {
          fetched_at: string
          game_date: string
          game_id: string
          goalie_ids: number[]
          skater_ids: number[]
          start_date: string
          team_abbr: string
        }
        Insert: {
          fetched_at: string
          game_date: string
          game_id: string
          goalie_ids: number[]
          skater_ids: number[]
          start_date: string
          team_abbr: string
        }
        Update: {
          fetched_at?: string
          game_date?: string
          game_id?: string
          goalie_ids?: number[]
          skater_ids?: number[]
          start_date?: string
          team_abbr?: string
        }
        Relationships: []
      }
      player_season_stats: {
        Row: {
          athlete_id: string
          position_group: string
          season: number
          stats: number[]
          updated_at: string
          week: number
        }
        Insert: {
          athlete_id: string
          position_group: string
          season: number
          stats: number[]
          updated_at?: string
          week: number
        }
        Update: {
          athlete_id?: string
          position_group?: string
          season?: number
          stats?: number[]
          updated_at?: string
          week?: number
        }
        Relationships: []
      }
      position_traits: {
        Row: {
          as_of: string
          athlete_id: string
          athlete_name: string
          games: number
          headshot_url: string | null
          in_grade: boolean
          kind: string | null
          model_version: string
          percentile: number
          points_above_replacement: number | null
          position_group: string
          reliability: number | null
          season: number
          team: string
          trait: string
          uncertainty: number | null
          value: number
          week: number
        }
        Insert: {
          as_of: string
          athlete_id: string
          athlete_name: string
          games: number
          headshot_url?: string | null
          in_grade: boolean
          kind?: string | null
          model_version: string
          percentile: number
          points_above_replacement?: number | null
          position_group: string
          reliability?: number | null
          season: number
          team: string
          trait: string
          uncertainty?: number | null
          value: number
          week: number
        }
        Update: {
          as_of?: string
          athlete_id?: string
          athlete_name?: string
          games?: number
          headshot_url?: string | null
          in_grade?: boolean
          kind?: string | null
          model_version?: string
          percentile?: number
          points_above_replacement?: number | null
          position_group?: string
          reliability?: number | null
          season?: number
          team?: string
          trait?: string
          uncertainty?: number | null
          value?: number
          week?: number
        }
        Relationships: []
      }
      recommendation_schedule: {
        Row: {
          away_goals: number | null
          away_team: string
          completed: boolean
          game_id: string
          game_status: string
          home_goals: number | null
          home_team: string
          observed_at: string
          season: number
          start_date: string | null
        }
        Insert: {
          away_goals?: number | null
          away_team: string
          completed: boolean
          game_id: string
          game_status: string
          home_goals?: number | null
          home_team: string
          observed_at: string
          season: number
          start_date?: string | null
        }
        Update: {
          away_goals?: number | null
          away_team?: string
          completed?: boolean
          game_id?: string
          game_status?: string
          home_goals?: number | null
          home_team?: string
          observed_at?: string
          season?: number
          start_date?: string | null
        }
        Relationships: []
      }
      recommendations: {
        Row: {
          away_goals: number | null
          away_lambda: number
          away_team: string
          data_flags: Json
          decision_at: string
          edge_points: number | null
          expected_value_per_unit: number | null
          forecast_as_of: string
          game_date: string
          game_id: string
          graded_at: string | null
          home_goals: number | null
          home_lambda: number
          home_team: string
          kelly_fraction: number | null
          market: string
          market_fetched_at: string | null
          market_total: number | null
          minimum_price: number | null
          missing_input_count: number
          model_total: number
          model_version: string
          outcome: string
          point: number | null
          policy_version: string
          price: number | null
          pricing_weights: Json
          probability_edge: number | null
          profit_units: number | null
          provider: string | null
          provider_event_id: string | null
          provider_key: string | null
          provider_last_update: string | null
          provider_start_date: string | null
          published_at: string
          push_probability: number | null
          reason: string
          result_source_at: string | null
          season: number
          selection: string | null
          settlement_reason: string | null
          side: string | null
          source_timestamps: Json
          stake_units: number
          start_date: string
          status: string
          win_probability: number | null
        }
        Insert: {
          away_goals?: number | null
          away_lambda: number
          away_team: string
          data_flags: Json
          decision_at: string
          edge_points?: number | null
          expected_value_per_unit?: number | null
          forecast_as_of: string
          game_date: string
          game_id: string
          graded_at?: string | null
          home_goals?: number | null
          home_lambda: number
          home_team: string
          kelly_fraction?: number | null
          market: string
          market_fetched_at?: string | null
          market_total?: number | null
          minimum_price?: number | null
          missing_input_count: number
          model_total: number
          model_version: string
          outcome?: string
          point?: number | null
          policy_version: string
          price?: number | null
          pricing_weights: Json
          probability_edge?: number | null
          profit_units?: number | null
          provider?: string | null
          provider_event_id?: string | null
          provider_key?: string | null
          provider_last_update?: string | null
          provider_start_date?: string | null
          published_at?: string
          push_probability?: number | null
          reason: string
          result_source_at?: string | null
          season: number
          selection?: string | null
          settlement_reason?: string | null
          side?: string | null
          source_timestamps: Json
          stake_units: number
          start_date: string
          status: string
          win_probability?: number | null
        }
        Update: {
          away_goals?: number | null
          away_lambda?: number
          away_team?: string
          data_flags?: Json
          decision_at?: string
          edge_points?: number | null
          expected_value_per_unit?: number | null
          forecast_as_of?: string
          game_date?: string
          game_id?: string
          graded_at?: string | null
          home_goals?: number | null
          home_lambda?: number
          home_team?: string
          kelly_fraction?: number | null
          market?: string
          market_fetched_at?: string | null
          market_total?: number | null
          minimum_price?: number | null
          missing_input_count?: number
          model_total?: number
          model_version?: string
          outcome?: string
          point?: number | null
          policy_version?: string
          price?: number | null
          pricing_weights?: Json
          probability_edge?: number | null
          profit_units?: number | null
          provider?: string | null
          provider_event_id?: string | null
          provider_key?: string | null
          provider_last_update?: string | null
          provider_start_date?: string | null
          published_at?: string
          push_probability?: number | null
          reason?: string
          result_source_at?: string | null
          season?: number
          selection?: string | null
          settlement_reason?: string | null
          side?: string | null
          source_timestamps?: Json
          stake_units?: number
          start_date?: string
          status?: string
          win_probability?: number | null
        }
        Relationships: []
      }
      team_ratings: {
        Row: {
          as_of: string
          away_attack: number
          away_defense: number
          away_xga: number
          away_xgf: number
          home_attack: number
          home_defense: number
          home_xga: number
          home_xgf: number
          insufficient_window: boolean
          model_version: string
          published_at: string
          rating: number
          team: string
          team_abbr: string
          window_games_away: number
          window_games_home: number
        }
        Insert: {
          as_of: string
          away_attack: number
          away_defense: number
          away_xga: number
          away_xgf: number
          home_attack: number
          home_defense: number
          home_xga: number
          home_xgf: number
          insufficient_window: boolean
          model_version: string
          published_at?: string
          rating: number
          team: string
          team_abbr: string
          window_games_away: number
          window_games_home: number
        }
        Update: {
          as_of?: string
          away_attack?: number
          away_defense?: number
          away_xga?: number
          away_xgf?: number
          home_attack?: number
          home_defense?: number
          home_xga?: number
          home_xgf?: number
          insufficient_window?: boolean
          model_version?: string
          published_at?: string
          rating?: number
          team?: string
          team_abbr?: string
          window_games_away?: number
          window_games_home?: number
        }
        Relationships: []
      }
      teams: {
        Row: {
          color: string | null
          conference: string | null
          division: string | null
          logo_dark: string | null
          logo_light: string | null
          team: string
          team_abbr: string
        }
        Insert: {
          color?: string | null
          conference?: string | null
          division?: string | null
          logo_dark?: string | null
          logo_light?: string | null
          team: string
          team_abbr: string
        }
        Update: {
          color?: string | null
          conference?: string | null
          division?: string | null
          logo_dark?: string | null
          logo_light?: string | null
          team?: string
          team_abbr?: string
        }
        Relationships: []
      }
    }
    Views: {
      live_predictions: {
        Row: {
          away_goals: number | null
          away_lambda: number | null
          away_team: string | null
          closing_away_price: number | null
          closing_home_price: number | null
          closing_observed_at: string | null
          closing_source: string | null
          closing_total: number | null
          forecast_as_of: string | null
          forecast_recorded_at: string | null
          game_date: string | null
          game_id: string | null
          home_goals: number | null
          home_lambda: number | null
          home_team: string | null
          home_win_prob: number | null
          last_period_type: string | null
          model_total: number | null
          model_version: string | null
          pure_home_win_prob: number | null
          pure_model_total: number | null
          season: number | null
          source: string | null
          source_fetched_at: string | null
          start_date: string | null
        }
        Relationships: []
      }
      recommendation_performance: {
        Row: {
          average_ev: number | null
          first_decision_at: string | null
          last_decision_at: string | null
          last_graded_at: string | null
          losses: number | null
          no_plays: number | null
          pending: number | null
          picks: number | null
          profit_units: number | null
          pushes: number | null
          roi: number | null
          season: number | null
          segment: string | null
          segment_kind: string | null
          staked_units: number | null
          thin_sample: boolean | null
          unique_games: number | null
          voids: number | null
          win_rate: number | null
          wins: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      forecast_accuracy: { Args: { p_source?: string }; Returns: Json }
      latest_market_snapshots: {
        Args: { p_cutoffs?: Json; p_game_ids: string[] }
        Returns: {
          away_price: number | null
          away_puck_price: number | null
          away_regulation_price: number | null
          draw_price: number | null
          fetched_at: string
          game_id: string
          home_price: number | null
          home_puck_price: number | null
          home_regulation_price: number | null
          over_price: number | null
          provider_key: string
          provider_last_update: string | null
          puck_line: number | null
          quote_verifications: Json
          total_line: number | null
          under_price: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "market_snapshots"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      quote_verification_valid: {
        Args: {
          decision: string
          evidence: Json
          expected_game: string
          expected_market: string
          expected_point: number
          expected_price: number
          expected_provider: string
          expected_side: string
          expected_start: string
          fetched: string
          published: string
          receipt: Json
        }
        Returns: boolean
      }
      recommendation_dashboard: {
        Args: { p_from?: string; p_market?: string; p_season?: number }
        Returns: Json
      }
      recommendation_summary: {
        Args: { p_from?: string; p_market?: string; p_season?: number }
        Returns: {
          average_ev: number | null
          first_decision_at: string | null
          last_decision_at: string | null
          last_graded_at: string | null
          losses: number | null
          no_plays: number | null
          pending: number | null
          picks: number | null
          profit_units: number | null
          pushes: number | null
          roi: number | null
          season: number | null
          segment: string | null
          segment_kind: string | null
          staked_units: number | null
          thin_sample: boolean | null
          unique_games: number | null
          voids: number | null
          win_rate: number | null
          wins: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "recommendation_performance"
          isOneToOne: false
          isSetofReturn: true
        }
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  cfb: {
    Enums: {},
  },
  lmb: {
    Enums: {},
  },
  mlb: {
    Enums: {},
  },
  nfl: {
    Enums: {},
  },
  nhl: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
