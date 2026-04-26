<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        if ($request->user()->role !== 'administrateur') {
            return response()->json(['message' => 'Accès réservé aux administrateurs.'], 403);
        }

        return response()->json([
            'parts'     => $this->partsAnalytics(),
            'providers' => $this->providersAnalytics(),
        ]);
    }

    private function partsAnalytics(): array
    {
        $totalCost = DB::table('intervention_parts')
            ->sum(DB::raw('quantite * cout_unitaire'));

        $avgUnitCost = DB::table('intervention_parts')
            ->whereNotNull('cout_unitaire')
            ->avg('cout_unitaire');

        $totalQty = DB::table('intervention_parts')->sum('quantite');

        $byCondition = DB::table('intervention_parts')
            ->select('etat_piece', DB::raw('COUNT(*) as count'), DB::raw('SUM(quantite) as total_qty'))
            ->groupBy('etat_piece')
            ->get();

        $topParts = DB::table('intervention_parts')
            ->select('nom_piece', DB::raw('SUM(quantite) as total_qty'), DB::raw('COUNT(*) as occurrences'))
            ->groupBy('nom_piece')
            ->orderByDesc('total_qty')
            ->limit(10)
            ->get();

        $mostExpensive = DB::table('intervention_parts')
            ->select('nom_piece', DB::raw('SUM(quantite * cout_unitaire) as total_cost'))
            ->whereNotNull('cout_unitaire')
            ->groupBy('nom_piece')
            ->orderByDesc('total_cost')
            ->limit(10)
            ->get();

        $monthlyTrend = DB::table('intervention_parts')
            ->select(
                DB::raw("DATE_FORMAT(created_at, '%Y-%m') as month"),
                DB::raw('SUM(quantite * cout_unitaire) as total_cost'),
                DB::raw('SUM(quantite) as total_qty')
            )
            ->whereNotNull('cout_unitaire')
            ->where('created_at', '>=', now()->subMonths(12))
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        $partsPerIntervention    = DB::table('intervention_parts')
            ->select('intervention_id', DB::raw('COUNT(*) as parts_count'))
            ->groupBy('intervention_id')
            ->get();

        $avgPartsPerIntervention = $partsPerIntervention->avg('parts_count');

        return [
            'total_cost'                 => round($totalCost, 2),
            'avg_unit_cost'              => round($avgUnitCost, 2),
            'total_qty'                  => $totalQty,
            'avg_parts_per_intervention' => round($avgPartsPerIntervention, 1),
            'by_condition'               => $byCondition,
            'top_parts'                  => $topParts,
            'most_expensive'             => $mostExpensive,
            'monthly_trend'              => $monthlyTrend,
        ];
    }

    private function providersAnalytics(): array
    {
        $total       = DB::table('external_providers')->count();
        $withEmail   = DB::table('external_providers')->whereNotNull('email')->count();
        $withPhone   = DB::table('external_providers')->whereNotNull('telephone')->count();
        $withAddress = DB::table('external_providers')->whereNotNull('adresse')->count();
        $withBon     = DB::table('external_providers')->whereNotNull('reference_bon')->count();

        $topCompanies = DB::table('external_providers')
            ->select('nom_societe', DB::raw('COUNT(*) as count'))
            ->groupBy('nom_societe')
            ->orderByDesc('count')
            ->limit(10)
            ->get();

        $registrationTrend = DB::table('external_providers')
            ->select(
                DB::raw("DATE_FORMAT(created_at, '%Y-%m') as month"),
                DB::raw('COUNT(*) as count')
            )
            ->where('created_at', '>=', now()->subMonths(12))
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        $completenessStats = DB::table('external_providers')
            ->select(
                DB::raw('AVG(
                    (CASE WHEN telephone     IS NOT NULL THEN 1 ELSE 0 END) +
                    (CASE WHEN email         IS NOT NULL THEN 1 ELSE 0 END) +
                    (CASE WHEN adresse       IS NOT NULL THEN 1 ELSE 0 END) +
                    (CASE WHEN reference_bon IS NOT NULL THEN 1 ELSE 0 END)
                ) / 4 * 100 as avg_completeness')
            )
            ->first();

        return [
            'total'              => $total,
            'with_email'         => $withEmail,
            'with_phone'         => $withPhone,
            'with_address'       => $withAddress,
            'with_bon'           => $withBon,
            'top_companies'      => $topCompanies,
            'registration_trend' => $registrationTrend,
            'avg_completeness'   => round($completenessStats->avg_completeness ?? 0, 1),
        ];
    }
}