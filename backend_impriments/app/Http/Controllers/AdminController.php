<?php

namespace App\Http\Controllers;
use App\Models\Printer ;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\DB;
use App\Models\Intervention ;
use App\Models\ExternalProvider ;
use App\Models\Consumable ;





use Illuminate\Http\Request;
use App\Models\User ;
use App\Models\Site ;
use Illuminate\Support\Facades\Hash;

use Illuminate\Support\Facades\Auth;
use App\Models\IncidentRequest;
use Psy\CodeCleaner\FinalClassPass;
use Symfony\Component\CssSelector\XPath\Extension\FunctionExtension;

class AdminController extends Controller
{
    // Admin login
    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required|min:6',
        ]);

        // Attempt login
        if (!Auth::attempt($request->only('email', 'password'))) {
            return response()->json([
                'message' => 'Identifiants incorrects'
            ], 401);
        }

        $user = Auth::user();

        // Check admin role
    

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json([
            'user'  => $user,
            'token' => $token,
        ]);
    }

    // Admin logout
    public function logout(Request $request)
    {
        // Delete current token
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Déconnecté avec succès'
        ]);
    }







    public function register_chef_materiel(Request $request)
    {
        $authUser = $request->user(); 
        if (!$authUser) {
            return response()->json(['message' => 'Not logged in'], 401);
        }

        // 2. تحقق إذا المستخدم admin
        if ($authUser->role !== 'administrateur') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // 3. Validation
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'site_id' => 'required|exists:sites,id', // لازم site_id لمستخدم responsable_site
            'telephone' => 'nullable|string',
            'fonction' => 'nullable|string',
            'service' => 'nullable|string',
        ]);

        // 4. إنشاء المستخدم بدور responsable_site
        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'responsable_site', // ثابت
            'site_id' => $validated['site_id'],
            'telephone' => $validated['telephone'] ?? null,
            'fonction' => $validated['fonction'] ?? null,
            'service' => $validated['service'] ?? null,
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Responsable site created successfully',
            'user' => $user,
            'token' => $token
        ], 201);
    }
    public function getSites(Request $request)
{
    $user = $request->user(); 

    if (!$user) {
        return response()->json(['message' => 'Not logged in'], 401);
    }

    if ($user->role !== 'administrateur') {
        return response()->json(['message' => 'Unauthorized'], 403);
    }

    $sites = Site::all(['id', 'name', 'ville']);
    return response()->json($sites);
}



    public function register_utilisateur(Request $request)
    {
        $authUser = $request->user(); 
        if (!$authUser) {
            return response()->json(['message' => 'Not logged in'], 401);
        }

        if ($authUser->role !== 'administrateur') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'site_id' => 'required|exists:sites,id', // لازم site_id لمستخدم responsable_site
            'telephone' => 'nullable|string',
            'fonction' => 'nullable|string',
            'service' => 'nullable|string',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'utilisateur', 
            'site_id' => $validated['site_id'],
            'telephone' => $validated['telephone'] ?? null,
            'fonction' => $validated['fonction'] ?? null,
            'service' => $validated['service'] ?? null,
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Responsable site created successfully',
            'user' => $user,
            'token' => $token
        ], 201);
    }



        public function Ajouter_Site(Request $request)
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'Vous devez être connecté'], 401);
        }

        if ($user->role !== 'administrateur') {
            return response()->json(['message' => 'Accès refusé: rôle non autorisé'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code_projet' => 'nullable|string|max:100',
            'ville' => 'required|string|max:100',
            'adresse' => 'nullable|string|max:255',
            'administrateur' => 'nullable|string|max:255',
            'statut' => 'in:actif,inactif'
        ]);

  
        $site = Site::create($validated);

        return response()->json([
            'message' => 'Site ajouté avec succès',
            'site' => $site
        ], 201);
    }





    public function register_technicien(Request $request)
    {
        $authUser = $request->user(); 
        if (!$authUser) {
            return response()->json(['message' => 'Not logged in'], 401);
        }

        if ($authUser->role !== 'administrateur') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'site_id' => 'required|exists:sites,id', // لازم site_id لمستخدم responsable_site
            'telephone' => 'nullable|string',
            'fonction' => 'nullable|string',
            'service' => 'nullable|string',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'technicien', 
            'site_id' => $validated['site_id'],
            'telephone' => $validated['telephone'] ?? null,
            'fonction' => $validated['fonction'] ?? null,
            'service' => $validated['service'] ?? null,
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Responsable site created successfully',
            'user' => $user,
            'token' => $token
        ], 201);
    }
    public function get_users(Request $request)
{
    $user = $request->user(); 

    if (!$user) {
        return response()->json(['message' => 'Not logged in'], 401);
    }

    if ($user->role !== 'administrateur') {
        return response()->json(['message' => 'Unauthorized'], 403);
    }

    // Fetch users with their site details
    $users = User::with(['site' => function ($query) {
        $query->select('id', 'ville');
    }])
    ->select('id', 'name', 'service', 'email', 'telephone', 'role', 'site_id')
    ->orderByDesc('id')
    ->get();
   

    return response()->json($users);
}

  

public function delete_user(User $user, Request $request)
{
    $auth_user = $request->user();

    if (!$auth_user) {
        return response()->json([
            "message" => "You are not logged in"
        ], 401);
    }

    if ($auth_user->role !== 'administrateur') {
        return response()->json([
            "message" => "Unauthorized"
        ], 403);
    }

    if ($auth_user->id === $user->id) {
        return response()->json([
            "message" => "You cannot delete yourself"
        ], 400);
    }

    $user->delete();

    return response()->json([
        "message" => "User deleted successfully"
    ], 200);
}

public function update_user(User $user, Request $request)
{
    $auth_user = $request->user();

    if (!$auth_user) {
        return response()->json([
            "message" => "You are not logged in"
        ], 401);
    }

    if ($auth_user->role !== 'administrateur') {
        return response()->json([
            "message" => "Unauthorized"
        ], 403);
    }

    $validated = $request->validate([
        "name" => "sometimes|string|max:255",
        "email" => "sometimes|email|unique:users,email," . $user->id,
        "role" => "sometimes|string",
        "service" => "sometimes|string",
        "telephone" => "sometimes|string"
    ]);

    $user->update($validated);

    return response()->json([
        "message" => "User updated successfully",
        "user" => $user
    ], 200);
}

public function total_users(Request $request)
{
    $auth_user = $request->user();

    if (!$auth_user) {
        return response()->json([
            "message" => "You are not logged in"
        ], 401);
    }

    if ($auth_user->role !== 'administrateur') {
        return response()->json([
            "message" => "Unauthorized"
        ], 403);
    }

    $total = User::count();

    return response()->json([
        "total_users" => $total
    ], 200);
}
public function total_admins(Request $request)
{
    $auth_user = $request->user();

    if (!$auth_user) {
        return response()->json([
            "message" => "You are not logged in"
        ], 401);
    }

    if ($auth_user->role !== 'administrateur') {
        return response()->json([
            "message" => "Unauthorized"
        ], 403);
    }

    $total_admins = User::where('role', 'administrateur')->count();

    return response()->json([
        "total_admins" => $total_admins
    ], 200);
}
public function total_techniciens(Request $request)
{
    $auth_user = $request->user();

    if (!$auth_user) {
        return response()->json([
            "message" => "You are not logged in"
        ], 401);
    }

    if ($auth_user->role !== 'administrateur') {
        return response()->json([
            "message" => "Unauthorized"
        ], 403);
    }

    $total_technicien = User::where('role', 'technicien')->count();

    return response()->json([
        "total_techniciens" => $total_technicien
    ], 200);
}



public function getConnectedUserSite(Request $request)
{
    $auth_user = $request->user();

    if (!$auth_user) {
        return response()->json(['message' => 'Not logged in'], 401);
    }

    if ($auth_user->role !== 'responsable_site') {
        return response()->json(['message' => 'Unauthorized'], 403);
    }
     $sites = Site::select('id', 'ville')->get();

    

    return response()->json([
        'success' => true,
        'sites' => $sites
    ]);
}
public function getUsersOfMySite(Request $request)
{
    $auth_user = $request->user();

    // Auth check
    if (!$auth_user) {
        return response()->json(['message' => 'Not logged in'], 401);
    }

    // Role check
    if ($auth_user->role !== 'responsable_site') {
        return response()->json(['message' => 'Unauthorized'], 403);
    }

    // Get site
    $site = $auth_user->site;

    if (!$site) {
        return response()->json(['message' => 'No site assigned'], 404);
    }

       $users = User::where('role', 'utilisateur')
        ->select('id', 'name')
        ->get();


    return response()->json($users);
}
public function createPrinter(Request $request)
{
    // 1️⃣ تحقق من authentication + role
    $auth_user = $request->user();
    if (!$auth_user) {
        return response()->json(['message' => 'Not logged in'], 401);
    }
    if ($auth_user->role !== 'responsable_site') {
        return response()->json(['message' => 'Unauthorized'], 403);
    }

    // 2️⃣ Validation
    $validator = Validator::make($request->all(), [
        'code_interne' => 'required|string|unique:printers,code_interne',
        'marque' => 'required|string',
        'modele' => 'required|string',
        'numero_serie' => 'required|string|unique:printers,numero_serie',
        'fabricant' => 'required|string',
        'fournisseur' => 'required|string',
        'prix_ht' => 'nullable|numeric',
        'type' => 'required|string',
        'site_id' => 'required|exists:sites,id',
        'service_departement' => 'nullable|string',
        'date_reception' => 'nullable|date',
        'date_livraison' => 'nullable|date',
        'date_acquisition' => 'nullable|date',
        'etat' => 'required|in:operationnelle,en_panne,en_maintenance,hors_service',
        'user_id' => 'nullable|exists:users,id',
        'compteur_actuel' => 'nullable|integer',
        'observations' => 'nullable|string',
    ]);

    if ($validator->fails()) {
        return response()->json(['errors' => $validator->errors()], 422);
    }

    // 3️⃣ Create printer
    $printer = Printer::create($validator->validated());

    // 4️⃣ Return response
    return response()->json([
        'message' => 'Printer created successfully',
        'printer' => $printer
    ], 201);
}
public function all_users_for_responsable(Request $request)
{
    $auth_user = $request->user();

    if (!$auth_user) {
        return response()->json(['error' => 'You are not connected'], 401);
    }

    if ($auth_user->role !== 'responsable_site') {
        return response()->json(['error' => 'Unauthorized'], 403);
    }

    $users = User::where('role',  ['utilisateur', 'technicien'])
        ->with('site:id,ville')   // eager load site, only id + ville
        ->select('id', 'name','role', 'email',"telephone", 'site_id')
        ->get()
        ->map(function ($user) {
            return [
                'id'    => $user->id,
                'name'  => $user->name,
                'email' => $user->email,
                "telephone"=>$user->telephone,
                'ville' => $user->site?->ville ?? 'N/A',
                "role"=>$user->role
            ];
        });

    return response()->json($users);
}


public function getPrintersForResponsable(Request $request)
{
    $auth_user = $request->user();

    if (!$auth_user) {
        return response()->json(['error' => 'You are not connected'], 401);
    }

    if ($auth_user->role !== 'responsable_site') {
        return response()->json(['error' => 'Unauthorized'], 403);
    }

    $printers = Printer::with([
        'site:id,ville',
        'user:id,name,email',
    ])
    ->select(
        'id',
        'code_interne',
        'marque',
        'modele',
        'type',
        'etat',
        'service_departement',
        'site_id',
        'user_id'
    )
    ->get()
    ->map(function ($printer) {
        return [
            'id'                  => $printer->id,
            'code_interne'        => $printer->code_interne,
            'marque'              => $printer->marque,
            'modele'              => $printer->modele,
            'type'                => $printer->type,
            'etat'                => $printer->etat,
            'service_departement' => $printer->service_departement,
            'ville'               => $printer->site?->ville ?? '—',
            'user_name'           => $printer->user?->name  ?? '—',
            'user_email'          => $printer->user?->email ?? '—',
        ];
    });

    return response()->json($printers);
}
public function getMyPrinters(Request $request)
{
    $auth_user = $request->user();

    if (!$auth_user) {
        return response()->json(['error' => 'You are not connected'], 401);
    }

    if ($auth_user->role !== 'utilisateur') {
        return response()->json(['error' => 'Unauthorized'], 403);
    }

    $printers = Printer::with(['site:id,ville'])
        ->where('user_id', $auth_user->id)
        ->select('id', 'code_interne', 'marque', 'modele', 'type', 'etat', 'service_departement', 'site_id')
        ->get()
        ->map(function ($printer) {
            return [
                'id'                  => $printer->id,
                'code_interne'        => $printer->code_interne,
                'marque'              => $printer->marque,
                'modele'              => $printer->modele,
                'type'                => $printer->type,
                'etat'                => $printer->etat,
                'service_departement' => $printer->service_departement,
                'ville'               => $printer->site?->ville ?? '—',
            ];
        });

    return response()->json($printers);
}
public function getMyIncidents(Request $request)
{
    $auth_user = $request->user();

    if (!$auth_user) {
        return response()->json(['error' => 'You are not connected'], 401);
    }

    if ($auth_user->role !== 'utilisateur') {
        return response()->json(['error' => 'Unauthorized'], 403);
    }

    $incidents = IncidentRequest::with(['printer:id,marque,modele,code_interne'])
        ->where('user_id', $auth_user->id)
        ->select('id', 'printer_id', 'date_declaration', 'type_panne', 'priorite', 'statut', 'description')
        ->orderBy('created_at', 'desc')
        ->get();

    return response()->json($incidents);
}
public function declareIncident(Request $request)
{
    $auth_user = $request->user();

    $validated = $request->validate([
        'printer_id'  => 'required|exists:printers,id',
        'type_panne'  => 'required|string|max:255',
        'priorite'    => 'required|in:basse,normale,haute,urgente',
        'description' => 'required|string',
    ]);

    $printer = Printer::where('id', $validated['printer_id'])
        ->where('user_id', $auth_user->id)
        ->firstOrFail();

    $incident = DB::transaction(function () use ($validated, $auth_user, $printer) {

        $incident = IncidentRequest::create([
            'printer_id'       => $validated['printer_id'],
            'user_id'          => $auth_user->id,
            'date_declaration' => now(),
            'type_panne'       => $validated['type_panne'],
            'priorite'         => $validated['priorite'],
            'description'      => $validated['description'],
            'statut'           => 'en_attente',
        ]);

        $incident->load('printer:id,marque,modele,code_interne');

        $responsables = User::where('site_id', $printer->site_id)
            ->where('role', 'responsable_site')
            ->select('id', 'email', 'name')
            ->get();

        foreach ($responsables as $responsable) {
            Mail::send([], [], function ($message) use ($responsable, $incident, $auth_user) {
                $message->to($responsable->email)
                    ->subject('New Incident – ' . e($incident->printer->code_interne))
                    ->html('
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">

                            <h2 style="margin-bottom: 24px;">New Incident Report</h2>

                            <table style="width: 100%; border-collapse: collapse; font-size: 15px;">
                                <tr style="border-bottom: 1px solid #eee;">
                                    <td style="padding: 8px 0; color: #666; width: 140px;">Declared by</td>
                                    <td style="padding: 8px 0;">' . e($auth_user->name) . '</td>
                                </tr>
                                <tr style="border-bottom: 1px solid #eee;">
                                    <td style="padding: 8px 0; color: #666;">Printer</td>
                                    <td style="padding: 8px 0;">' . e($incident->printer->marque) . ' ' . e($incident->printer->modele) . '</td>
                                </tr>
                                <tr style="border-bottom: 1px solid #eee;">
                                    <td style="padding: 8px 0; color: #666;">Internal code</td>
                                    <td style="padding: 8px 0;">' . e($incident->printer->code_interne) . '</td>
                                </tr>
                                <tr style="border-bottom: 1px solid #eee;">
                                    <td style="padding: 8px 0; color: #666;">Failure type</td>
                                    <td style="padding: 8px 0;">' . e($incident->type_panne) . '</td>
                                </tr>
                                <tr style="border-bottom: 1px solid #eee;">
                                    <td style="padding: 8px 0; color: #666;">Priority</td>
                                    <td style="padding: 8px 0;">' . e(ucfirst($incident->priorite)) . '</td>
                                </tr>
                                <tr style="border-bottom: 1px solid #eee;">
                                    <td style="padding: 8px 0; color: #666;">Date</td>
                                    <td style="padding: 8px 0;">' . e($incident->date_declaration) . '</td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px 0; color: #666; vertical-align: top;">Description</td>
                                    <td style="padding: 8px 0;">' . nl2br(e($incident->description)) . '</td>
                                </tr>
                            </table>

                        </div>
                    ');
            });
        }

        return $incident;
    });

    return response()->json($incident, 201);
}


public function fetch_incidents_requests(Request $request)
{
    // 1. check if logged in
    if (!$request->user()) {
        return response()->json([
            'message' => 'Non authentifié. Veuillez vous connecter.'
        ], 401);
    }

    // 2. check role
    if ($request->user()->role !== 'responsable_site') {
        return response()->json([
            'message' => 'Accès refusé. Vous n\'êtes pas responsable de site.'
        ], 403);
    }

    $incidents = IncidentRequest::with(['printer', 'user'])
        ->orderBy('created_at', 'desc')
        ->get();

    return response()->json([
        'data' => $incidents
    ], 200);
}
public function update_incident_status(Request $request, IncidentRequest $incidentRequest)
{
    $user = $request->user();

    if (!$user) {
        return response()->json([
            'message' => 'Non authentifié. Veuillez vous connecter.'
        ], 401);
    }

    if ($user->role !== 'responsable_site') {
        return response()->json([
            'message' => 'Accès refusé. Vous n\'êtes pas responsable de site.'
        ], 403);
    }

    // 🚀 تم حذف التحقق من site

    $validated = $request->validate([
        'status' => 'required|in:en_attente,affectee,en_cours,resolue,cloturee'
    ]);

    $incidentRequest->update([
        'statut' => $validated['status']
    ]);

    return response()->json([
        'message' => 'Statut mis à jour avec succès.',
        'data'    => $incidentRequest
    ], 200);
}

public function create_full_intervention(Request $request)
{
    // 1. Check if user is authenticated
    $user = $request->user();

    if (!$user) {
        return response()->json([
            "message" => "Not logged in."
        ], 401);
    }

    // 2. Check role
    $allowedRoles = ["responsable_site", "technicien"];

    if (!in_array($user->role, $allowedRoles)) {
        return response()->json([
            "message" => "Unauthorized."
        ], 403);
    }

    // 3. Validate everything at once
    $request->validate([
        // Intervention
        'intervention.printer_id'           => 'required|exists:printers,id',
        'intervention.incident_request_id'  => 'nullable|exists:incident_requests,id',
        'intervention.technicien_id'        => 'nullable|exists:users,id',
        'intervention.external_provider_id' => 'nullable|exists:external_providers,id',
        'intervention.type_intervenant'     => 'required|in:interne,externe',
        'intervention.type_intervention'    => 'required|in:corrective,preventive,depannage,remplacement_consommable,controle_technique',
        'intervention.date_intervention'    => 'required|date',
        'intervention.description_probleme' => 'nullable|string',
        'intervention.diagnostic'           => 'nullable|string',
        'intervention.actions_effectuees'   => 'nullable|string',
        'intervention.resultat'             => 'nullable|string',
        'intervention.etat_avant'           => 'nullable|in:operationnelle,en_panne,degradee',
        'intervention.etat_apres'           => 'nullable|in:operationnelle,en_panne,degradee',
        'intervention.duree_minutes'        => 'nullable|integer|min:0',
        'intervention.compteur_imprimante'  => 'nullable|integer|min:0',
        'intervention.cout'                 => 'nullable|numeric|min:0',
        'intervention.observations'         => 'nullable|string',
        'intervention.statut'               => 'nullable|in:en_cours,cloturee',

        // Parts (array)
        'parts'                             => 'nullable|array',
        'parts.*.nom_piece'                 => 'required|string|max:255',
        'parts.*.reference'                 => 'nullable|string|max:255',
        'parts.*.quantite'                  => 'nullable|integer|min:1',
        'parts.*.etat_piece'                => 'required|in:neuve,reconditionnee,occasion',
        'parts.*.motif_remplacement'        => 'nullable|string',
        'parts.*.cout_unitaire'             => 'nullable|numeric|min:0',
        'parts.*.commentaire'               => 'nullable|string',

        // Consumables (array)
        'consumables'                            => 'nullable|array',
        'consumables.*.printer_id'               => 'required|exists:printers,id',
        'consumables.*.type'                     => 'required|string',
        'consumables.*.marque'                   => 'nullable|string',
        'consumables.*.reference'                => 'nullable|string',
        'consumables.*.couleur'                  => 'nullable|string',
        'consumables.*.date_installation'        => 'required|date',
        'consumables.*.date_remplacement'        => 'nullable|date',
        'consumables.*.compteur_installation'    => 'required|integer|min:0',
        'consumables.*.compteur_remplacement'    => 'nullable|integer|min:0',
        'consumables.*.pages_imprimees'          => 'nullable|integer|min:0',
        'consumables.*.duree_utilisation_jours'  => 'nullable|integer|min:0',
        'consumables.*.statut'                   => 'nullable|in:installe,remplace,en_cours',
        'consumables.*.motif_remplacement'       => 'nullable|string',
    ]);

    // 4. Transaction — all or nothing
    try {
        $result = DB::transaction(function () use ($request) {

            // Step 1: Create intervention
            $intervention = Intervention::create($request->input('intervention'));

            // Step 2: Create parts linked to intervention
            if ($request->has('parts')) {
                foreach ($request->input('parts') as $part) {
                    $intervention->parts()->create($part);
                }
            }

            // Step 3: Create consumables linked to intervention
            if ($request->has('consumables')) {
                foreach ($request->input('consumables') as $consumable) {
                    $intervention->consumables()->create($consumable);
                }
            }

            return $intervention->load(['parts', 'consumables']);
        });

        return response()->json([
            "message" => "Intervention, parts and consumables created successfully.",
            "data"    => $result
        ], 201);

    } catch (\Exception $e) {
        return response()->json([
            "message" => "Something went wrong, nothing was saved.",
            "error"   => $e->getMessage()
        ], 500);
    }
}


public function fetch_techniciens(Request $request)
{
    $user = $request->user();

    // Check if user is authenticated
    if (!$user) {
        return response()->json([
            'message' => 'You are not authenticated'
        ], 401);
    }

    // Check role
    if ($user->role !== 'responsable_site') {
        return response()->json([
            'message' => 'Unauthorized'
        ], 403);
    }

    // Fetch techniciens
    $techniciens = User::where('role', 'technicien')->get();

    return response()->json([
        'techniciens' => $techniciens
    ], 200);
}

public function storeExternalProvider(Request $request)
{
    $user = $request->user();

    // Check authentication
    if (!$user) {
        return response()->json([
            'message' => 'You are not authenticated'
        ], 401);
    }

    // Check role = administrateur
    if ($user->role !== 'administrateur') {
        return response()->json([
            'message' => 'Only administrateur can perform this action'
        ], 403);
    }

    // Validation (مهم جدًا)
    $validated = $request->validate([
        'nom_intervenant' => 'required|string|max:255',
        'nom_societe'     => 'required|string|max:255',
        'telephone'       => 'nullable|string|max:20',
        'email'           => 'nullable|email|max:255',
        'adresse'         => 'nullable|string|max:255',
        'reference_bon'   => 'nullable|string|max:255',
    ]);

    // Insert
    $provider = ExternalProvider::create($validated);

    return response()->json([
        'message' => 'External provider created successfully',
        'data' => $provider
    ], 201);
}
public function fetchExternalProviders(Request $request)
{
    $user = $request->user();

    // Check authentication
    if (!$user) {
        return response()->json([
            'message' => 'You are not authenticated'
        ], 401);
    }

    // Check role = responsable_site
    if ($user->role !== 'responsable_site') {
        return response()->json([
            'message' => 'Only responsable_site can access this data'
        ], 403);
    }

    // Fetch data
    $providers = ExternalProvider::all();

    return response()->json([
        'external_providers' => $providers
    ], 200);
}




public function store_consomabke(Request $request)
{
    $user = $request->user();

    if (!$user) {
        return response()->json([
            'message' => 'Non authentifié'
        ], 401);
    }

    if ($user->role !== 'responsable_site') {
        return response()->json([
            'message' => 'Accès refusé'
        ], 403);
    }

    $validated = $request->validate([
        'printer_id' => 'required|exists:printers,id',
        'type' => 'required|string',
        'marque' => 'nullable|string',
        'reference' => 'nullable|string',
        'couleur' => 'nullable|string',
        'date_installation' => 'required|date',
        'compteur_installation' => 'required|integer',
    ]);

    $consumable = Consumable::create($validated);

    return response()->json([
        'message' => 'Consumable créé avec succès',
        'data' => $consumable
    ], 201);
}


// POST /api/create_intervention
public function createIntervention(Request $request)
{
    $validated = $request->validate([
        'intervention.printer_id'           => 'required|exists:printers,id',
        'intervention.incident_request_id'  => 'nullable|exists:incident_requests,id',
        'intervention.technicien_id'        => 'nullable|exists:users,id',
        'intervention.external_provider_id' => 'nullable|exists:external_providers,id',
        'intervention.type_intervenant'     => 'required|in:interne,externe',
        'intervention.type_intervention'    => 'required|in:corrective,preventive,depannage,remplacement_consommable,controle_technique',
        'intervention.date_intervention'    => 'required|date',
        'intervention.description_probleme' => 'nullable|string',
        'intervention.diagnostic'           => 'nullable|string',
        'intervention.actions_effectuees'   => 'nullable|string',
        'intervention.resultat'             => 'nullable|string',
        'intervention.etat_avant'           => 'nullable|in:operationnelle,en_panne,degradee',
        'intervention.etat_apres'           => 'nullable|in:operationnelle,en_panne,degradee',
        'intervention.duree_minutes'        => 'nullable|integer|min:0',
        'intervention.compteur_imprimante'  => 'nullable|integer|min:0',
        'intervention.cout'                 => 'nullable|numeric|min:0',
        'intervention.observations'         => 'nullable|string',
        'intervention.statut'               => 'required|in:en_cours,cloturee',
    ]);

    $intervention = Intervention::create($validated['intervention']);

    return response()->json([
        'message'         => 'Intervention created',
        'intervention_id' => $intervention->id,
    ], 201);
}

// POST /api/add_intervention_parts
public function addInterventionParts(Request $request)
{
    $validated = $request->validate([
        'intervention_id'        => 'required|exists:interventions,id',
        'parts'                  => 'nullable|array',
        'parts.*.nom_piece'      => 'required_with:parts|string|max:255',
        'parts.*.reference'      => 'nullable|string|max:255',
        'parts.*.quantite'       => 'required_with:parts|integer|min:1',
        'parts.*.etat_piece'     => 'required_with:parts|in:neuve,reconditionnee,occasion',
        'parts.*.motif_remplacement' => 'nullable|string',
        'parts.*.cout_unitaire'  => 'nullable|numeric|min:0',
        'parts.*.commentaire'    => 'nullable|string',
    ]);

    $intervention = Intervention::findOrFail($validated['intervention_id']);

    if (!empty($validated['parts'])) {
        foreach ($validated['parts'] as $part) {
            $intervention->parts()->create($part);
        }
    }

    return response()->json([
        'message' => 'Parts added successfully',
        'intervention' => $intervention->load('parts'),
    ], 201);
}













}









