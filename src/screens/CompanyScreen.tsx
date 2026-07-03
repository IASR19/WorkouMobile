import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../services/api";

const PLAN_LABELS: Record<string, { label: string; color: string }> = {
  essencial: { label: "Essencial", color: "#7c4dff" },
  pro: { label: "Pro", color: "#00d3b0" },
  business: { label: "Business", color: "#ffc107" },
  enterprise: { label: "Enterprise", color: "#ff5d73" },
};

export default function CompanyScreen() {
  const [company, setCompany] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [seats, setSeats] = useState<any[]>([]);
  const [billing, setBilling] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"overview" | "seats" | "billing">("overview");

  // Add seat modal
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [seatName, setSeatName] = useState("");
  const [seatEmail, setSeatEmail] = useState("");
  const [seatPassword, setSeatPassword] = useState("");
  const [seatLoading, setSeatLoading] = useState(false);

  const loadData = async () => {
    try {
      const [c, p, s, b] = await Promise.all([
        api.getMyCompany(),
        api.getMyRecruiterProfile(),
        api.getSeats(),
        api.getBillingRecords(),
      ]);
      setCompany(c);
      setProfile(p);
      setSeats(s);
      setBilling(b);
    } catch (error: any) {
      Alert.alert(
        "Erro",
        error?.response?.data?.message ?? "Erro ao carregar dados da empresa",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const isOwner = profile?.companyRole === "owner";

  const handleAddSeat = async () => {
    if (!seatName || !seatEmail || seatPassword.length < 6) {
      Alert.alert(
        "Erro",
        "Preencha todos os campos (senha mínimo 6 caracteres)",
      );
      return;
    }
    setSeatLoading(true);
    try {
      const res = await api.addSeat({
        name: seatName,
        email: seatEmail,
        password: seatPassword,
      });
      Alert.alert(
        "Sucesso",
        res.chargedExtra
          ? "Gestor adicionado! Uma cobrança adicional foi realizada pelo seat extra."
          : "Gestor adicionado com sucesso!",
      );
      setSeatName("");
      setSeatEmail("");
      setSeatPassword("");
      setAddModalVisible(false);
      await loadData();
    } catch (error: any) {
      Alert.alert(
        "Erro",
        error?.response?.data?.message ?? "Erro ao adicionar gestor",
      );
    } finally {
      setSeatLoading(false);
    }
  };

  const handleRemoveSeat = (profileId: string) => {
    Alert.alert(
      "Remover gestor",
      "Tem certeza que deseja remover este gestor?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Remover",
          style: "destructive",
          onPress: async () => {
            try {
              await api.removeSeat(profileId);
              await loadData();
              Alert.alert("Sucesso", "Gestor removido");
            } catch (error: any) {
              Alert.alert(
                "Erro",
                error?.response?.data?.message ?? "Erro ao remover gestor",
              );
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#7c4dff" />
      </View>
    );
  }

  if (!company) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorTitle}>Empresa não encontrada</Text>
        <Text style={styles.errorText}>
          Você ainda não tem uma empresa cadastrada.
        </Text>
      </View>
    );
  }

  const planInfo = PLAN_LABELS[company.plan] ?? {
    label: company.plan ?? "Sem plano",
    color: "#666",
  };
  const totalSeats = company.seatsAllowed + company.extraSeats;
  const activeSeats = seats.filter((s) => s.isActive).length;
  const jobsLeft = Math.max(
    0,
    company.jobsPerMonth + company.extraJobs - company.jobsPostedThisMonth,
  );

  return (
    <View style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.companyIconBox}>
            <Ionicons name="business" size={24} color="#fff" />
          </View>
          <View style={styles.companyInfo}>
            <Text style={styles.companyName}>{company.name}</Text>
            <View style={styles.planBadge}>
              <Text style={[styles.planBadgeText, { color: planInfo.color }]}>
                {planInfo.label}
              </Text>
            </View>
          </View>
        </View>

        {/* Quick stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="people" size={24} color="#7c4dff" />
            <Text style={styles.statValue}>
              {activeSeats} / {totalSeats === 9999 ? "∞" : totalSeats}
            </Text>
            <Text style={styles.statLabel}>Gestores RH</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="briefcase" size={24} color="#00d3b0" />
            <Text style={styles.statValue}>
              {jobsLeft === 9999 ? "∞" : jobsLeft}
            </Text>
            <Text style={styles.statLabel}>Vagas restantes</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="receipt" size={24} color="#ffc107" />
            <Text style={styles.statValue}>{billing.length}</Text>
            <Text style={styles.statLabel}>Cobranças</Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, tab === "overview" && styles.tabActive]}
            onPress={() => setTab("overview")}
          >
            <Text
              style={[
                styles.tabText,
                tab === "overview" && styles.tabTextActive,
              ]}
            >
              Visão geral
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, tab === "seats" && styles.tabActive]}
            onPress={() => setTab("seats")}
          >
            <Text
              style={[styles.tabText, tab === "seats" && styles.tabTextActive]}
            >
              Gestores
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, tab === "billing" && styles.tabActive]}
            onPress={() => setTab("billing")}
          >
            <Text
              style={[
                styles.tabText,
                tab === "billing" && styles.tabTextActive,
              ]}
            >
              Cobranças
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab content */}
        {tab === "overview" && (
          <View style={styles.tabContent}>
            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>Plano atual</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Plano</Text>
                <Text style={[styles.infoValue, { color: planInfo.color }]}>
                  {planInfo.label}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Seats incluídos</Text>
                <Text style={styles.infoValue}>
                  {company.seatsAllowed === 9999
                    ? "Ilimitado"
                    : company.seatsAllowed}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Vagas/mês</Text>
                <Text style={styles.infoValue}>
                  {company.jobsPerMonth === 9999
                    ? "Ilimitado"
                    : company.jobsPerMonth}
                </Text>
              </View>
            </View>
          </View>
        )}

        {tab === "seats" && (
          <View style={styles.tabContent}>
            {!isOwner && (
              <View style={styles.alertBox}>
                <Ionicons name="information-circle" size={20} color="#ffc107" />
                <Text style={styles.alertText}>
                  Apenas o proprietário pode adicionar ou remover gestores
                </Text>
              </View>
            )}

            {isOwner && (
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => setAddModalVisible(true)}
              >
                <Ionicons name="add-circle" size={20} color="#fff" />
                <Text style={styles.addButtonText}>Adicionar gestor</Text>
              </TouchableOpacity>
            )}

            {seats
              .filter((s) => s.isActive)
              .map((seat) => (
                <View key={seat.id} style={styles.seatCard}>
                  <View style={styles.seatAvatar}>
                    <Text style={styles.seatAvatarText}>
                      {seat.user?.name?.[0] ?? "U"}
                    </Text>
                  </View>
                  <View style={styles.seatInfo}>
                    <Text style={styles.seatName}>{seat.user?.name}</Text>
                    <Text style={styles.seatEmail}>{seat.user?.email}</Text>
                    <View
                      style={[
                        styles.seatRoleBadge,
                        {
                          backgroundColor:
                            seat.companyRole === "owner"
                              ? "#7c4dff22"
                              : "#00d3b022",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.seatRoleText,
                          {
                            color:
                              seat.companyRole === "owner"
                                ? "#7c4dff"
                                : "#00d3b0",
                          },
                        ]}
                      >
                        {seat.companyRole === "owner"
                          ? "Proprietário"
                          : "Gestor RH"}
                      </Text>
                    </View>
                  </View>
                  {isOwner && seat.companyRole !== "owner" && (
                    <TouchableOpacity onPress={() => handleRemoveSeat(seat.id)}>
                      <Ionicons name="trash" size={20} color="#ff5d73" />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
          </View>
        )}

        {tab === "billing" && (
          <View style={styles.tabContent}>
            {billing.map((record, idx) => (
              <View key={idx} style={styles.billingCard}>
                <Text style={styles.billingType}>{record.type}</Text>
                <Text style={styles.billingDescription}>
                  {record.description}
                </Text>
                <Text style={styles.billingAmount}>
                  R$ {record.amount.toFixed(2)}
                </Text>
                <Text style={styles.billingDate}>
                  {new Date(record.createdAt).toLocaleDateString("pt-BR")}
                </Text>
              </View>
            ))}
            {billing.length === 0 && (
              <Text style={styles.emptyText}>Nenhuma cobrança registrada</Text>
            )}
          </View>
        )}
      </ScrollView>

      {/* Add Seat Modal */}
      <Modal visible={addModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Adicionar gestor</Text>
            <TextInput
              style={styles.input}
              placeholder="Nome"
              placeholderTextColor="#666"
              value={seatName}
              onChangeText={setSeatName}
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#666"
              keyboardType="email-address"
              autoCapitalize="none"
              value={seatEmail}
              onChangeText={setSeatEmail}
            />
            <TextInput
              style={styles.input}
              placeholder="Senha (mínimo 6 caracteres)"
              placeholderTextColor="#666"
              secureTextEntry
              value={seatPassword}
              onChangeText={setSeatPassword}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => !seatLoading && setAddModalVisible(false)}
                disabled={seatLoading}
              >
                <Text style={styles.modalButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonAdd]}
                onPress={handleAddSeat}
                disabled={seatLoading}
              >
                {seatLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.modalButtonTextAdd}>Adicionar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a0a",
    padding: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  companyIconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#7c4dff",
    justifyContent: "center",
    alignItems: "center",
  },
  companyInfo: {
    marginLeft: 12,
    flex: 1,
  },
  companyName: {
    fontSize: 20,
    fontWeight: "900",
    color: "#fff",
    marginBottom: 4,
  },
  planBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: "#7c4dff22",
  },
  planBadgeText: {
    fontSize: 11,
    fontWeight: "800",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    marginHorizontal: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "900",
    color: "#fff",
    marginTop: 4,
  },
  statLabel: {
    fontSize: 10,
    color: "#888",
    textAlign: "center",
    marginTop: 2,
  },
  tabs: {
    flexDirection: "row",
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  tabActive: {
    backgroundColor: "#7c4dff22",
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#888",
  },
  tabTextActive: {
    color: "#7c4dff",
    fontWeight: "800",
  },
  tabContent: {
    marginTop: 8,
  },
  infoCard: {
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    padding: 16,
  },
  infoCardTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  infoLabel: {
    fontSize: 14,
    color: "#888",
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
  },
  alertBox: {
    flexDirection: "row",
    backgroundColor: "#ffc10722",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: "center",
  },
  alertText: {
    fontSize: 13,
    color: "#ffc107",
    marginLeft: 8,
    flex: 1,
  },
  addButton: {
    flexDirection: "row",
    backgroundColor: "#7c4dff",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#fff",
    marginLeft: 8,
  },
  seatCard: {
    flexDirection: "row",
    backgroundColor: "#1a1a1a",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    alignItems: "center",
  },
  seatAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#7c4dff",
    justifyContent: "center",
    alignItems: "center",
  },
  seatAvatarText: {
    fontSize: 16,
    fontWeight: "900",
    color: "#fff",
  },
  seatInfo: {
    flex: 1,
    marginLeft: 12,
  },
  seatName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#fff",
  },
  seatEmail: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  seatRoleBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
  },
  seatRoleText: {
    fontSize: 10,
    fontWeight: "700",
  },
  billingCard: {
    backgroundColor: "#1a1a1a",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  billingType: {
    fontSize: 13,
    fontWeight: "800",
    color: "#7c4dff",
    textTransform: "uppercase",
  },
  billingDescription: {
    fontSize: 14,
    color: "#fff",
    marginTop: 4,
  },
  billingAmount: {
    fontSize: 18,
    fontWeight: "900",
    color: "#00d3b0",
    marginTop: 8,
  },
  billingDate: {
    fontSize: 12,
    color: "#888",
    marginTop: 4,
  },
  emptyText: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
    marginTop: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#fff",
    textAlign: "center",
  },
  errorText: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#1a1a1a",
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 16,
  },
  input: {
    backgroundColor: "#0a0a0a",
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: "#fff",
    marginBottom: 12,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 4,
  },
  modalButtonCancel: {
    backgroundColor: "#333",
  },
  modalButtonAdd: {
    backgroundColor: "#7c4dff",
  },
  modalButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#fff",
  },
  modalButtonTextAdd: {
    fontSize: 15,
    fontWeight: "800",
    color: "#fff",
  },
});
