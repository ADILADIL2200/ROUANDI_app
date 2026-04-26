<?php

namespace App\Http\Controllers;

use App\Models\Consumable;
use App\Models\Printer;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ConsumableStatisticsController extends Controller
{
    /**
     * GLOBAL DASHBOARD STATISTICS
     */
    public function dashboard_statistics(Request $request)
    {
        /*
        |--------------------------------------------------------------------------
        | AUTH CHECK
        |--------------------------------------------------------------------------
        */

        $auth_user = $request->user();

        if (!$auth_user) {
            return response()->json([
                'error' => 'You are not connected'
            ], 401);
        }

        /*
        |--------------------------------------------------------------------------
        | ROLE CHECK
        |--------------------------------------------------------------------------
        */

        if (
            $auth_user->role !== 'administrateur' &&
            $auth_user->role !== 'responsable_site'
        ) {
            return response()->json([
                'error' => 'Unauthorized'
            ], 403);
        }

        /*
        |--------------------------------------------------------------------------
        | GLOBAL STATISTICS
        |--------------------------------------------------------------------------
        */

        $total_consumables = Consumable::count();

        $installed = Consumable::where('statut', 'installe')->count();

        $replaced = Consumable::where('statut', 'remplace')->count();

        $in_progress = Consumable::where('statut', 'en_cours')->count();

        $total_pages = Consumable::sum('pages_imprimees');

        $average_duration = Consumable::avg('duree_utilisation_jours');

        /*
        |--------------------------------------------------------------------------
        | Unexpected Logic 1 🔥
        | Detect abnormal consumables usage
        |--------------------------------------------------------------------------
        */

        $abnormal_consumables = Consumable::where(function ($query) {

            $query->where('pages_imprimees', '<', 500)
                  ->where('statut', 'remplace');

        })->get();

        /*
        |--------------------------------------------------------------------------
        | Unexpected Logic 2 🔥
        | Predict consumables near replacement
        |--------------------------------------------------------------------------
        */

        $near_replacement = Consumable::where(
                'pages_imprimees',
                '>=',
                8000
            )
            ->where('statut', '!=', 'remplace')
            ->get();

        /*
        |--------------------------------------------------------------------------
        | Unexpected Logic 3 🔥
        | Most consuming printers
        |--------------------------------------------------------------------------
        */

        $top_printers = Printer::withCount('consumables')
            ->orderByDesc('consumables_count')
            ->take(5)
            ->get();

        /*
        |--------------------------------------------------------------------------
        | Unexpected Logic 4 🔥
        | Monthly replacements chart data
        |--------------------------------------------------------------------------
        */

        $monthly_replacements = Consumable::select(
                DB::raw('MONTH(date_remplacement) as month'),
                DB::raw('COUNT(*) as total')
            )
            ->whereNotNull('date_remplacement')
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        /*
        |--------------------------------------------------------------------------
        | Unexpected Logic 5 🔥
        | Consumables expired by duration
        |--------------------------------------------------------------------------
        */

        $expired_consumables = Consumable::where(
                'duree_utilisation_jours',
                '>',
                180
            )
            ->where('statut', '!=', 'remplace')
            ->get();

        /*
        |--------------------------------------------------------------------------
        | Unexpected Logic 6 🔥
        | AI-like prediction
        |--------------------------------------------------------------------------
        */

        $predictions = Consumable::all()->map(function ($consumable) {

            if (!$consumable->date_installation) {
                return null;
            }

            $installation_date = Carbon::parse(
                $consumable->date_installation
            );

            $predicted_date = $installation_date->addDays(120);

            return [
                'consumable_id' => $consumable->id,
                'type' => $consumable->type,
                'printer_id' => $consumable->printer_id,
                'predicted_replacement_date' =>
                    $predicted_date->format('Y-m-d'),
            ];
        });

        /*
        |--------------------------------------------------------------------------
        | RETURN RESPONSE
        |--------------------------------------------------------------------------
        */

        return response()->json([

            'message' => 'Consumables statistics loaded successfully',

            'global_statistics' => [

                'total_consumables' => $total_consumables,
                'installed' => $installed,
                'replaced' => $replaced,
                'in_progress' => $in_progress,
                'total_pages_printed' => $total_pages,
                'average_duration_days' => round($average_duration, 2),
            ],

            'abnormal_consumables' => $abnormal_consumables,

            'near_replacement' => $near_replacement,

            'top_printers' => $top_printers,

            'monthly_replacements' => $monthly_replacements,

            'expired_consumables' => $expired_consumables,

            'replacement_predictions' => $predictions,
        ]);
    }
}