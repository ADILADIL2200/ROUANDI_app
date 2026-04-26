<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Printer;
use App\Models\IncidentRequest;
use Illuminate\Support\Facades\DB;
use App\Models\Intervention;

class StatisticController extends Controller
{
    public function dashboardStats(Request $request)
    {
        return response()->json([
            'users'       => User::where('role', 'utilisateur')->count(),
            'technicians' => User::where('role', 'technicien')->count(),
            'printers'    => Printer::count(),

            'interventions' => [
                'total' => Intervention::count(),
            ],

            'incidents' => [
                'total'       => IncidentRequest::count(),
                'pending'     => IncidentRequest::where('statut', 'en_attente')->count(),
                'assigned'    => IncidentRequest::where('statut', 'affectee')->count(),
                'in_progress' => IncidentRequest::where('statut', 'en_cours')->count(),
                'resolved'    => IncidentRequest::where('statut', 'resolue')->count(),
                'closed'      => IncidentRequest::where('statut', 'cloturee')->count(),
            ],
        ]);
    }

    public function incidentEvolution(Request $request)
    {
        $evolution = IncidentRequest::selectRaw("
                DATE_FORMAT(date_declaration, '%Y-%m')  as period,
                DATE_FORMAT(date_declaration, '%b %y')  as label,
                COUNT(*)                                as total,
                SUM(statut = 'en_attente')              as pending,
                SUM(statut = 'affectee')                as assigned,
                SUM(statut = 'en_cours')                as in_progress,
                SUM(statut = 'resolue')                 as resolved,
                SUM(statut = 'cloturee')                as closed
            ")
            ->where('date_declaration', '>=', now()->subMonths(6)->toDateString())
            ->groupBy('period', 'label')
            ->orderBy('period', 'asc')
            ->get();

        return response()->json($evolution);
    }

    public function interventionStats(Request $request)
    {
        $typeIntervention = Intervention::select(
            'type_intervention',
            DB::raw('COUNT(*) as total'),
            DB::raw('SUM(cout) as total_cost')
        )
        ->groupBy('type_intervention')
        ->get();

        $typeIntervenant = Intervention::select(
            'type_intervenant',
            DB::raw('COUNT(*) as total'),
            DB::raw('SUM(cout) as total_cost')
        )
        ->groupBy('type_intervenant')
        ->get();

        $globalCost = Intervention::sum('cout');

        return response()->json([
            'type_intervention' => $typeIntervention,
            'type_intervenant'  => $typeIntervenant,
            'total_cost'        => $globalCost,
        ]);
    }

    public function getPrinterCountByVille(Request $request)
    {
        return Printer::query()
            ->join('sites', 'printers.site_id', '=', 'sites.id')
            ->whereNotNull('printers.site_id')
            ->groupBy('sites.ville')
            ->selectRaw('sites.ville, COUNT(printers.id) as total_printers')
            ->get();
    }
}